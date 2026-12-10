import json
from pathlib import Path

from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse

from accounts.models import Profile

from .models import Ending, Play, PlayStep, Scenario


def post_play(client, **data):
    body = {"scenario": "phishing", "ending": "ng1", "log": []} | data
    return client.post(reverse("sim:api_play"), json.dumps(body), content_type="application/json")


class PagesTests(TestCase):
    def test_pages_open(self):
        for name, args in [("sim:home", []), ("sim:mode", []), ("sim:stats", []), ("sim:help", []),
                           ("sim:start", ["phishing"]), ("sim:play", ["fake-shop"]), ("sim:explain", ["support-scam"]),
                           ("sim:start", ["one-click"]), ("sim:play", ["zero-click"]), ("sim:explain", ["invest"]),
                           ("sim:about", []), ("sim:terms", []), ("sim:privacy", [])]:
            with self.subTest(name=name):
                self.assertEqual(self.client.get(reverse(name, args=args)).status_code, 200)

    def test_seeded_scenarios(self):
        self.assertEqual(list(Scenario.objects.values_list("slug", flat=True)),
                         ["phishing", "fake-shop", "support-scam", "one-click", "zero-click", "invest"])
        for sc in Scenario.objects.all():
            self.assertEqual(set(sc.endings.values_list("kind", flat=True)), {"ok", "ng", "quit"})

    def test_endings_match_latest_export(self):
        """シナリオの JS から取り出した最新の JSON と、データベースの結末が同じ（マイグレーションの入れ忘れを見つける）"""
        data = sorted((Path(__file__).resolve().parent / "migrations" / "data").glob("scenarios_*.json"))[-1]
        for item in json.loads(data.read_text(encoding="utf-8")):
            for e in item["endings"]:
                with self.subTest(scenario=item["slug"], code=e["code"]):
                    got = Ending.objects.get(scenario__slug=item["slug"], code=e["code"])
                    self.assertEqual((got.kind, got.title, got.short, got.after), (e["kind"], e["title"], e["short"], e["after"]))

    def test_unpublished_is_hidden(self):
        Scenario.objects.filter(slug="phishing").update(is_published=False)
        self.assertEqual(self.client.get(reverse("sim:start", args=["phishing"])).status_code, 404)
        self.assertEqual(post_play(self.client).status_code, 400)

    def test_play_page_loads_engine_and_scenario(self):
        html = self.client.get(reverse("sim:play", args=["phishing"])).content.decode()
        self.assertIn("sim/js/engine.js", html)
        self.assertIn("sim/js/scenarios/phishing.js", html)
        self.assertIn("sim/js/scenarios/apps.js", html)  # 電話・設定などのスマホのアプリ
        self.assertIn("window.SagiSim.IMG", html)

    def test_footer_links_to_site_pages(self):
        html = self.client.get(reverse("sim:home")).content.decode()
        for name in ("sim:about", "sim:terms", "sim:privacy", "sim:help"):
            self.assertIn(f'href="{reverse(name)}"', html)

    def test_missing_page_uses_site_404(self):
        res = self.client.get("/no-such-page/")
        self.assertEqual(res.status_code, 404)
        self.assertContains(res, "ページが見つかりません", status_code=404)
        self.assertContains(res, reverse("sim:mode"), status_code=404)

    def test_help_links_to_official_pages(self):
        html = self.client.get(reverse("sim:help")).content.decode()
        for host in ("www.npa.go.jp", "www.caa.go.jp", "www.ipa.go.jp", "www.fsa.go.jp"):
            self.assertIn(f"https://{host}/", html)
        self.assertIn('rel="noopener"', html)


class JourneyTests(TestCase):
    """はじめての方への手順・進み具合・次のおすすめ。"""

    def test_first_visit_suggests_first_scenario(self):
        res = self.client.get(reverse("sim:home"))
        self.assertContains(res, "はじめての方へ")
        self.assertEqual(res.context["journey"]["played"], 0)
        self.assertEqual(res.context["journey"]["next"].slug, "phishing")

    def test_progress_and_next_after_playing(self):
        post_play(self.client, ending="ok")
        res = self.client.get(reverse("sim:mode"))
        j = res.context["journey"]
        self.assertEqual((j["played"], j["ok"], j["total"]), (1, 1, 6))
        self.assertEqual(j["next"].slug, "fake-shop")
        self.assertContains(res, "次のおすすめ")

    def test_result_shows_same_ending_rate_and_next(self):
        other = self.client_class()
        post_play(other, ending="ng1")
        post_play(other, ending="ok")
        res = post_play(self.client, ending="ng1")
        page = self.client.get(res.json()["result_url"])
        self.assertEqual(page.context["same"], {"n": 3, "pct": 67})
        self.assertEqual(page.context["next"].slug, "fake-shop")  # 今のシナリオ以外で、まだ体験していないもの
        self.assertContains(page, "この結末になった人")

    def test_done_tests_link_to_their_results(self):
        from quiz.models import TestAttempt
        from quiz.tests import answers
        self.client.post(reverse("quiz:take", args=["pre"]), {"seed": "1"} | answers(correct=False))
        self.client.post(reverse("quiz:take", args=["post"]), {"seed": "2"} | answers())
        pre, post = TestAttempt.objects.get(phase="pre"), TestAttempt.objects.get(phase="post")
        res = self.client.get(reverse("sim:home"))
        self.assertContains(res, reverse("quiz:attempt", args=[pre.id]))
        self.assertContains(res, reverse("quiz:attempt", args=[post.id]))
        self.assertContains(res, "体験の前 0点 → 体験の後 10点")

    def test_result_suggests_pre_test_first(self):
        page = self.client.get(post_play(self.client, ending="ok").json()["result_url"])
        self.assertContains(page, reverse("quiz:take", args=["pre"]))
        self.assertNotContains(page, reverse("quiz:take", args=["post"]))

    def test_handoff_clears_progress_on_this_browser(self):
        post_play(self.client, ending="ok")
        self.assertContains(self.client.get(reverse("sim:home")), reverse("sim:handoff"))
        self.assertEqual(self.client.get(reverse("sim:handoff")).status_code, 200)
        res = self.client.post(reverse("sim:handoff"))
        self.assertRedirects(res, reverse("sim:home"), fetch_redirect_response=False)
        home = self.client.get(reverse("sim:home"))
        self.assertEqual(home.context["journey"]["played"], 0)
        self.assertContains(home, "前の人の進み具合を消しました")
        self.assertEqual(Play.objects.count(), 1)  # 集計のための記録は残る

    def test_next_is_unsolved_when_all_played(self):
        for slug in ("phishing", "fake-shop", "support-scam", "one-click", "zero-click", "invest"):
            post_play(self.client, scenario=slug, ending="quit" if slug == "zero-click" else "ok-block" if slug == "invest" else "ok")
        j = self.client.get(reverse("sim:home")).context["journey"]
        self.assertEqual(j["played"], 6)
        self.assertEqual(j["next"].slug, "zero-click")


class ApiPlayTests(TestCase):
    def test_saves_play_and_steps(self):
        log = [{"kind": "check", "label": "アドレスを確かめた", "dev": "phone"},
               {"kind": "decide", "label": "カード番号を入力して支払った", "dev": "phone"},
               {"kind": "hint", "label": "ヒントを見た"}]
        res = post_play(self.client, log=log)
        self.assertEqual(res.status_code, 201)
        p = Play.objects.get(pk=res.json()["id"])
        self.assertEqual(p.ending.code, "ng1")
        self.assertEqual((p.check_count, p.decide_count, p.hint_count), (1, 1, 1))
        self.assertEqual(list(p.steps.values_list("order", "kind", "device")), [(1, "check", "phone"), (2, "decide", "phone"), (3, "hint", "")])
        self.assertIsNone(p.user)
        self.assertTrue(p.session_key)
        self.assertEqual(self.client.get(res.json()["result_url"]).status_code, 200)

    def test_rejects_bad_input(self):
        url = reverse("sim:api_play")
        self.assertEqual(self.client.post(url, "not json", content_type="application/json").status_code, 400)
        self.assertEqual(post_play(self.client, scenario="nothing").status_code, 400)
        self.assertEqual(post_play(self.client, ending="ok-but-wrong").status_code, 400)
        self.assertEqual(post_play(self.client, log="text").status_code, 400)
        self.assertEqual(self.client.get(url).status_code, 405)

    def test_cleans_steps(self):
        log = [{"kind": "typed", "label": "入力した文字"}, "x", {"kind": "check", "label": "あ" * 300, "dev": "tablet"}] + \
              [{"kind": "decide", "label": "決めた"}] * 500
        p = Play.objects.get(pk=post_play(self.client, log=log).json()["id"])
        self.assertFalse(p.steps.filter(label="入力した文字").exists())
        first = p.steps.first()
        self.assertEqual((first.kind, len(first.label), first.device), ("check", 120, ""))
        self.assertLessEqual(p.steps.count(), 200)

    def test_csrf_is_required(self):
        from django.test import Client
        c = Client(enforce_csrf_checks=True)
        self.assertEqual(post_play(c).status_code, 403)

    def test_other_people_cannot_see_result(self):
        res = post_play(self.client)
        url = res.json()["result_url"]
        from django.test import Client
        self.assertEqual(Client().get(url).status_code, 404)
        u = User.objects.create_user("other", password="Sagisim-2026-x")
        c = Client(); c.force_login(u)
        self.assertEqual(c.get(url).status_code, 404)


class StatsTests(TestCase):
    def test_rates_traps_and_ranking(self):
        sc = Scenario.objects.get(slug="phishing")
        ok, ng = Ending.objects.get(scenario=sc, code="ok"), Ending.objects.get(scenario=sc, code="ng1")
        alice = User.objects.create_user("alice", password="Sagisim-2026-x")
        Profile.objects.create(user=alice, nickname="アリス")
        hidden = User.objects.create_user("bob", password="Sagisim-2026-x")
        Profile.objects.create(user=hidden, nickname="ボブ", show_in_ranking=False)
        Play.objects.create(scenario=sc, ending=ok, user=alice, check_count=2)
        Play.objects.create(scenario=sc, ending=ok, user=hidden, check_count=1)
        bad = Play.objects.create(scenario=sc, ending=ng, session_key="x", check_count=0)
        PlayStep.objects.create(play=bad, order=1, kind="decide", label="リンクを開いた")
        PlayStep.objects.create(play=bad, order=2, kind="decide", label="カード番号を入力して支払った")
        res = self.client.get(reverse("sim:stats"))
        row = res.context["rows"][0]
        self.assertEqual((row["total"], row["ok"], row["ng"]), (3, 67, 33))
        self.assertEqual((row["checked_ok"], row["unchecked_ok"]), (100, 0))
        self.assertEqual(row["traps"], [("カード番号を入力して支払った", 1)])
        names = [r["name"] for r in res.context["ranking"]]
        self.assertEqual(names, ["アリス"])
        self.assertNotContains(res, "ボブ")


class HtmlVersionTests(TestCase):
    def test_html_version_is_up_to_date(self):
        """HTML版（html/）が、Django 版の仮想環境・シナリオ・テストの問題と同じか。違うときは python tools/build_html.py を実行する。"""
        import subprocess
        import sys
        from pathlib import Path

        root = Path(__file__).resolve().parent.parent
        r = subprocess.run([sys.executable, str(root / "tools" / "build_html.py"), "--check"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, "HTML版が古いです。python tools/build_html.py を実行してください。\n" + r.stdout)

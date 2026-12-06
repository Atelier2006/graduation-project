"""⑥SNS型投資詐欺で、届いたメッセージリクエストを「ブロック」だけでなく「削除」でも片づけられるようにした。
結末（ok-block）の「ひとこと」を、どちらでも合う文に直す。
data/scenarios_20261206.json は、tools/export_scenarios.js でシナリオの JS から取り出したもの（直したのは、この1か所だけ）。"""
import json
from pathlib import Path

from django.db import migrations

DATA = Path(__file__).resolve().parent / "data" / "scenarios_20261206.json"
OLD_SHORT = "SNSで突然届いたメッセージに返事をせず、ブロックしました。"


def ending(item_slug="invest", code="ok-block"):
    for item in json.loads(DATA.read_text(encoding="utf-8")):
        if item["slug"] == item_slug:
            return next(e for e in item["endings"] if e["code"] == code)
    raise LookupError(item_slug)


def put(apps, short):
    Ending = apps.get_model("sim", "Ending")
    Ending.objects.filter(scenario__slug="invest", code="ok-block").update(short=short)


class Migration(migrations.Migration):
    dependencies = [("sim", "0004_seed_new_scenarios")]
    operations = [migrations.RunPython(lambda apps, se: put(apps, ending()["short"]), lambda apps, se: put(apps, OLD_SHORT))]

"""全体レビュー（12/9）の文章の直しを入れる。
- 結末の「ひとこと」「その後」を、教訓（〜しましょう）で終わらせず、何が起きたか・なぜかで止める
- 途中でやめたときの「ひとこと」を「見抜くポイントと確かめ方は、解説で見られます。」に
- 開始ページの「これから起きること」（①③）、②の学ぶこと（支払い方法）、数字の前後の空白
data/scenarios_20261209b.json は、tools/export_scenarios.js でシナリオの JS から取り出したもの。"""
import json
from pathlib import Path

from django.db import migrations

HERE = Path(__file__).resolve().parent / "data"
NEW, OLD = HERE / "scenarios_20261209b.json", HERE / "scenarios_20261209.json"


def put(apps, path):
    """JSON の通りに、シナリオの説明と結末を入れる（ない結末は足し、ある結末は書きかえる。遊んだ記録があるので消さない）"""
    Scenario = apps.get_model("sim", "Scenario")
    Ending = apps.get_model("sim", "Ending")
    for item in json.loads(path.read_text(encoding="utf-8")):
        endings = item.pop("endings")
        sc, _ = Scenario.objects.update_or_create(slug=item["slug"], defaults=item)
        for e in endings:
            Ending.objects.update_or_create(scenario=sc, code=e["code"], defaults=e)


class Migration(migrations.Migration):
    dependencies = [("sim", "0007_alter_play_check_count_alter_playstep_kind")]
    operations = [migrations.RunPython(lambda apps, se: put(apps, NEW), lambda apps, se: put(apps, OLD))]

"""シナリオを6本にする（④ワンクリック詐欺・⑤ゼロクリック詐欺・⑥SNS型投資詐欺）。前からの3本にも、増えた結末を入れる。
data/scenarios_20261204.json は、tools/export_scenarios.js でシナリオの JS から取り出したもの。"""
import json
from pathlib import Path

from django.db import migrations

DATA = Path(__file__).resolve().parent / "data" / "scenarios_20261204.json"
NEW = ["one-click", "zero-click", "invest"]


def seed(apps, schema_editor):
    Scenario = apps.get_model("sim", "Scenario")
    Ending = apps.get_model("sim", "Ending")
    for item in json.loads(DATA.read_text(encoding="utf-8")):
        endings = item.pop("endings")
        sc, _ = Scenario.objects.update_or_create(slug=item["slug"], defaults=item)
        for e in endings:
            Ending.objects.update_or_create(scenario=sc, code=e["code"], defaults=e)


def unseed(apps, schema_editor):
    # 前からの3本に足した結末は、遊んだ記録が残っているかもしれないので消さない
    apps.get_model("sim", "Scenario").objects.filter(slug__in=NEW).delete()


class Migration(migrations.Migration):
    dependencies = [("sim", "0003_play_talk_count")]
    operations = [migrations.RunPython(seed, unseed)]

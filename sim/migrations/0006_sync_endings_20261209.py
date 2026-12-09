"""全体レビュー（12/9）で直した結末を入れる。
- ③サポート詐欺：警告の番号に電話してから切ったときの結末（ok-call）を足し、ng-time の題から「時間切れ」を外す
- ①フィッシング：ok-close の「ひとこと」を、ページを閉じたときにも SMS を消したときにも合う文にする
data/scenarios_20261209.json は、tools/export_scenarios.js でシナリオの JS から取り出したもの。
このあとも結末の文を直したら、同じように取り出して、このファイルと同じ形の移行を足す。"""
import json
from pathlib import Path

from django.db import migrations

HERE = Path(__file__).resolve().parent / "data"
NEW, OLD = HERE / "scenarios_20261209.json", HERE / "scenarios_20261206.json"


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
    dependencies = [("sim", "0005_invest_request_ending")]
    operations = [migrations.RunPython(lambda apps, se: put(apps, NEW), lambda apps, se: put(apps, OLD))]

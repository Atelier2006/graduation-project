"""力だめしテストの2問目（登録ドメイン）を、本物らしいアドレス（.top と .co.jp）に合わせる。"""
from django.db import migrations

ORDER = 2  # 何問目を変えるか（tools/build_html.py も、ORDER と NEW を読んで HTML版に入れる）
NEW = (
    "「https://hashire-unyu.redelivery-info.top/login」というアドレスで、サイトの持ち主を表す部分（登録ドメイン）はどれですか。",
    ["hashire-unyu", "*redelivery-info.top", "login", "https"],
    "登録ドメインは、いちばん右の「.top」とその左の1つです（「.co.jp」のように2つで1つの終わり方なら、その左の1つまで）。"
    "前に「hashire-unyu.」が付いていても、持ち主は別の人です。本物のハシレ運輸は hashire-unyu.co.jp です。",
)
OLD = (
    "「https://hashire-unyu.redelivery-info.example/login」というアドレスで、サイトの持ち主を表す部分（登録ドメイン）はどれですか。",
    ["hashire-unyu", "*redelivery-info.example", "login", "https"],
    "登録ドメインは、いちばん右の「.example」とその左の1つです。前に「hashire-unyu.」が付いていても、持ち主は別の人です。",
)


def put(apps, values):
    Question = apps.get_model("quiz", "Question")
    Choice = apps.get_model("quiz", "Choice")
    text, choices, explanation = values
    q = Question.objects.filter(order=ORDER).first()
    if q is None:
        return
    q.text, q.explanation = text, explanation
    q.save(update_fields=["text", "explanation"])
    q.choices.all().delete()
    for j, c in enumerate(choices):
        Choice.objects.create(question=q, text=c.lstrip("*"), is_correct=c.startswith("*"), order=j)


class Migration(migrations.Migration):
    dependencies = [("quiz", "0002_seed_questions")]
    operations = [migrations.RunPython(lambda apps, se: put(apps, NEW), lambda apps, se: put(apps, OLD))]

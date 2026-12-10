from django.urls import path

from . import views

app_name = "sim"
urlpatterns = [
    path("", views.home, name="home"),
    path("scenarios/", views.mode, name="mode"),
    path("scenarios/<slug:slug>/", views.start, name="start"),
    path("scenarios/<slug:slug>/play/", views.play, name="play"),
    path("scenarios/<slug:slug>/explain/", views.explain, name="explain"),
    path("results/<int:play_id>/", views.result, name="result"),
    path("stats/", views.stats, name="stats"),
    path("help/", views.help_page, name="help"),
    path("handoff/", views.handoff, name="handoff"),
    path("about/", views.about, name="about"),
    path("terms/", views.terms, name="terms"),
    path("privacy/", views.privacy, name="privacy"),
    path("api/plays/", views.api_play, name="api_play"),
    path("api/talk/", views.api_talk, name="api_talk"),
    path("api/talk/status/", views.api_talk_status, name="api_talk_status"),
]

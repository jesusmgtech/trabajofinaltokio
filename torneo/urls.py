# Rutas de la app

from django.urls import path
from .views import ResultadoCreateView, RegistroListView, LeaderboardView, \
    JuegoListView, JuegoDetailView, JuegoCreateView, JuegoUpdateView, JuegoDeleteView, \
    estado_inscripcion, inscribirse_en_juego, cancelar_inscripcion, MiHistorialView, RankingGlobalView, \
    toggle_inscripciones, toggle_finalizado, admin_remove_jugador, add_jugador_manual, admin_resultados_juego, admin_set_resultado, \
    ResultadosPorJuegoView

urlpatterns = [
    path('juegos/', JuegoListView.as_view(), name='lista_juegos'),
    path('resultados/crear/', ResultadoCreateView.as_view(), name='crear_resultado'),
    path('registros/<int:juego_id>/', RegistroListView.as_view(), name='lista_registros'),
    path('leaderboard/<int:juego_id>/', LeaderboardView.as_view(), name='leaderboard'),
    path("juegos/<int:pk>/", JuegoDetailView.as_view(), name="juego_detail"),
    path("juegos/<int:juego_id>/estado/", estado_inscripcion),
    path(
        "juegos/<int:juego_id>/cancelar/",
        cancelar_inscripcion
    ),
    path("ranking/global/", RankingGlobalView.as_view()),
    path("me/historial/", MiHistorialView.as_view()),
    path("juegos/<int:juego_id>/toggle-inscripciones/", toggle_inscripciones),
    path("juegos/<int:juego_id>/toggle-finalizado/", toggle_finalizado),

    path(
        "admin-torneos/juegos/<int:juego_id>/add-jugador/",
        add_jugador_manual
    ),

    path(
        "admin-torneos/juegos/<int:juego_id>/remove-jugador/<int:jugador_id>/",
        admin_remove_jugador
    ),
    path(
        "admin-torneos/juegos/<int:juego_id>/resultados/",
        admin_resultados_juego
    ),
    path(
        "admin-torneos/resultados/<int:registro_id>/set/",
        admin_set_resultado
    ),

    path(
        "resultados/juego/<int:juego_id>/",
        ResultadosPorJuegoView.as_view()
    ),


    # admin
    path("juegos/crear/", JuegoCreateView.as_view()),
    path("juegos/<int:pk>/editar/", JuegoUpdateView.as_view()),
    path("juegos/<int:pk>/borrar/", JuegoDeleteView.as_view()),
]

from .views import RegisterView, LoginView, LogoutView, MeView

urlpatterns += [
    path("auth/register/", RegisterView.as_view()),
    path("juegos/<int:juego_id>/inscribirse/", inscribirse_en_juego),
    path("auth/login/", LoginView.as_view()),
    path("auth/logout/", LogoutView.as_view()),
    path("auth/me/", MeView.as_view()),
]

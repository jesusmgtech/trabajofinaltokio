from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import get_user_model
User = get_user_model()
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.db.models import Min, Max
from django.db import IntegrityError
from django.utils.crypto import get_random_string
from .models import Resultado, Registro, Juego, Jugador
from .serializers import (
    ResultadoSerializer,
    RegistroSerializer,
    JuegoSerializer,
    UserRegisterSerializer
)

# -------------------------
# RESULTADOS
# -------------------------
NIVEL_ORDEN = {
    "amateur": 1,
    "normal": 2,
    "experto": 3,
}

class ResultadoCreateView(generics.CreateAPIView):
    queryset = Resultado.objects.all()
    serializer_class = ResultadoSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        registro = serializer.validated_data['registro']
        if registro.jugador.usuario != self.request.user and not self.request.user.is_admin:
            raise PermissionDenied("No puedes enviar resultados para otro jugador")
        serializer.save()

# -------------------------
# REGISTROS
# -------------------------

class RegistroListView(generics.ListAPIView):
    serializer_class = RegistroSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        juego_id = self.kwargs['juego_id']
        return Registro.objects.filter(juego_id=juego_id)

# -------------------------
# LEADERBOARD
# -------------------------

class LeaderboardView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, juego_id):
        juego = Juego.objects.get(id=juego_id)
        qs = Resultado.objects.filter(registro__juego=juego)

        nivel = request.query_params.get("nivel")
        if nivel:
            qs = qs.filter(registro__jugador__nivel=nivel)

        if juego.modo == "time":
            data = (
                qs.values("registro__jugador__nombre_completo")
                .annotate(valor=Min("tiempo_segundos"))
                .order_by("valor")
            )
        elif juego.modo == "points":
            data = (
                qs.values("registro__jugador__nombre_completo")
                .annotate(valor=Max("puntos"))
                .order_by("-valor")
            )
        elif juego.modo == "elim":
            data = (
                qs.filter(eliminado=False)
                .values("registro__jugador__nombre_completo")
                .annotate(valor=Min("creado_en"))
                .order_by("valor")
            )
        else:
            data = []

        response = [
            {
                "jugador": item["registro__jugador__nombre_completo"],
                "valor": item["valor"],
            }
            for item in data
        ]

        return Response(response)

# -------------------------
# JUEGOS
# -------------------------

class JuegoListView(generics.ListAPIView):
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [AllowAny]

class JuegoDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [AllowAny]

    def update(self, request, *args, **kwargs):
        if not request.user.is_authenticated or not request.user.is_superuser:
            return Response(
                {"error": "No tienes permisos para editar juegos"},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().update(request, *args, **kwargs)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated or not request.user.is_superuser:
            return Response(
                {"error": "No tienes permisos para borrar juegos"},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().delete(request, *args, **kwargs)


# -------------------------
# AUTH
# -------------------------

@method_decorator(csrf_exempt, name="dispatch")
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):

        serializer = UserRegisterSerializer(data=request.data)

        if serializer.is_valid():

            user = serializer.save()

            # crear jugador automáticamente
            Jugador.objects.get_or_create(
                usuario=user,
                defaults={
                    "nombre_completo": request.data.get(
                        "nombre_completo",
                        user.username
                    ),
                    "nivel": request.data.get(
                        "nivel",
                        "amateur"
                    )
                }
            )

            return Response(
                {
                    "message": "Usuario y jugador creados correctamente"
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

# LOGIN SIN csrf_exempt
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response(
                {"error": "Credenciales incorrectas"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        login(request, user)
        return Response({
            "id": user.id,
            "username": user.username,
            "is_admin": user.is_superuser
        })

@method_decorator(csrf_exempt, name="dispatch")
class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response({"message": "Logout correcto"})

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        jugador = user.jugador  # 👈 relación OneToOne

        return Response({
            "id": user.id,
            "username": user.username,
            "is_admin": user.is_superuser,
            "nivel": jugador.nivel,  # 👈 AQUÍ
            "nombre_completo": jugador.nombre_completo,
        })

from rest_framework.permissions import IsAdminUser

# -------------------------
# JUEGOS (ADMIN)
# -------------------------

class JuegoCreateView(generics.CreateAPIView):
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        if not self.request.user.is_superuser:
            raise PermissionDenied("Solo el admin puede crear juegos")
        serializer.save()


class JuegoUpdateView(generics.UpdateAPIView):
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [IsAdminUser]


class JuegoDeleteView(generics.DestroyAPIView):
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [IsAdminUser]

class MiHistorialView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        # comprobar que existe jugador
        jugador = getattr(request.user, "jugador", None)

        if not jugador:
            return Response(
                [],
                status=status.HTTP_200_OK
            )

        registros = Registro.objects.filter(jugador=jugador)

        data = []

        for r in registros:

            resultados = Resultado.objects.filter(registro=r)

            data.append({
                "juego_id": r.juego.id,
                "juego": r.juego.nombre,
                "activo": r.activo,
                "finalizado": r.juego.finalizado,
                "modo": r.juego.modo,
                "resultados": ResultadoSerializer(
                    resultados,
                    many=True
                ).data
            })

        return Response(data)


@api_view(["POST"])
@permission_classes([IsAdminUser])
def add_jugador_manual(request, juego_id):

    email = request.data.get("email")
    nombre = request.data.get("nombre_completo")
    nivel = request.data.get("nivel")

    if not email or not nombre or not nivel:
        return Response(
            {"error": "Email, nombre y nivel requeridos"},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        juego = Juego.objects.get(id=juego_id)
    except Juego.DoesNotExist:
        return Response(
            {"error": "Juego no existe"},
            status=status.HTTP_404_NOT_FOUND
        )

    # BUSCAR USER
    user = User.objects.filter(email=email).first()

    # CREAR USER SI NO EXISTE
    if not user:

        username_base = email.split("@")[0]
        username = username_base
        contador = 1

        while User.objects.filter(username=username).exists():
            username = f"{username_base}{contador}"
            contador += 1

        user = User.objects.create_user(
            username=username,
            email=email,
            password=get_random_string(12)
        )

    # BUSCAR O CREAR JUGADOR
    jugador, creado = Jugador.objects.get_or_create(
        usuario=user,
        defaults={
            "nombre_completo": nombre,
            "nivel": nivel
        }
    )

    # si ya existía, actualizar datos
    if not creado:
        jugador.nombre_completo = nombre
        jugador.nivel = nivel
        jugador.save()

    # CREAR REGISTRO
    if Registro.objects.filter(
        juego=juego,
        jugador=jugador
    ).exists():

        return Response(
            {"error": "Ya está inscrito"},
            status=status.HTTP_409_CONFLICT
        )

    Registro.objects.create(
        juego=juego,
        jugador=jugador,
        activo=True
    )

    return Response({
        "success": True,
        "jugador": jugador.nombre_completo,
        "email": user.email
    })

@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def admin_remove_jugador(request, juego_id, jugador_id):
    try:
        registro = Registro.objects.get(
            juego_id=juego_id,
            jugador_id=jugador_id
        )
        registro.delete()
        return Response({"mensaje": "Jugador eliminado"})
    except Registro.DoesNotExist:
        return Response(
            {"error": "Registro no encontrado"},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def inscribirse_en_juego(request, juego_id):
    jugador = request.user.jugador
    juego = Juego.objects.get(id=juego_id)

    if not juego.inscripciones_abiertas:
        return Response(
            {"detail": "Inscripciones cerradas"},
            status=status.HTTP_403_FORBIDDEN
        )

    if juego.finalizado:
        return Response(
            {"detail": "El juego ya ha finalizado"},
            status=status.HTTP_403_FORBIDDEN
        )

    if NIVEL_ORDEN[jugador.nivel] < NIVEL_ORDEN[juego.nivel_minimo]:
        return Response(
            {"detail": "Nivel insuficiente"},
            status=status.HTTP_403_FORBIDDEN
        )

    # BUSCAMOS SI YA EXISTE REGISTRO
    registro = Registro.objects.filter(
        jugador=jugador,
        juego=juego
    ).first()

    if registro:
        if registro.activo:
            return Response(
                {"detail": "Ya estás inscrito"},
                status=status.HTTP_409_CONFLICT
            )
        else:
            # REACTIVAMOS
            registro.activo = True
            registro.save()
            return Response(
                {"detail": "Inscripción reactivada"},
                status=status.HTTP_200_OK
            )

    # NO EXISTÍA → CREAR
    Registro.objects.create(
        jugador=jugador,
        juego=juego,
        activo=True
    )

    return Response(
        {"detail": "Inscripción correcta"},
        status=status.HTTP_201_CREATED
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def estado_inscripcion(request, juego_id):
    jugador = request.user.jugador

    inscrito = Registro.objects.filter(
        jugador=jugador,
        juego_id=juego_id,
        activo=True
    ).exists()

    return Response({"inscrito": inscrito})

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def cancelar_inscripcion(request, juego_id):
    jugador = request.user.jugador

    try:
        registro = Registro.objects.get(
            jugador=jugador,
            juego_id=juego_id,
            activo=True
        )
    except Registro.DoesNotExist:
        return Response(
            {"detail": "No estás inscrito"},
            status=status.HTTP_404_NOT_FOUND
        )

    if registro.juego.finalizado:
        return Response(
            {"detail": "El juego ya ha finalizado"},
            status=status.HTTP_403_FORBIDDEN
        )

    registro.activo = False
    registro.save()

    return Response({"detail": "Inscripción cancelada"})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def toggle_inscripciones(request, juego_id):
    if not request.user.is_superuser:
        return Response(
            {"detail": "Solo admin"},
            status=status.HTTP_403_FORBIDDEN
        )

    juego = Juego.objects.get(id=juego_id)
    juego.inscripciones_abiertas = not juego.inscripciones_abiertas
    juego.save()

    return Response({
        "inscripciones_abiertas": juego.inscripciones_abiertas
    })

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def toggle_finalizado(request, juego_id):
    if not request.user.is_superuser:
        return Response(
            {"detail": "Solo admin"},
            status=status.HTTP_403_FORBIDDEN
        )

    juego = Juego.objects.get(id=juego_id)
    juego.finalizado = not juego.finalizado
    juego.save()

    return Response({
        "finalizado": juego.finalizado
    })


# -------------------------
# RANKING GLOBAL
# -------------------------

class RankingGlobalView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Resultado.objects.all()

        data = (
            qs.values(
                "registro__jugador__id",
                "registro__jugador__nombre_completo",
                "registro__jugador__nivel",
            )
            .annotate(
                mejor_puntaje=Max("puntos"),
                mejor_tiempo=Min("tiempo_segundos"),
            )
        )

        ranking = []
        for item in data:
            ranking.append({
                "jugador": item["registro__jugador__nombre_completo"],
                "nivel": item["registro__jugador__nivel"],
                "mejor_puntaje": item["mejor_puntaje"],
                "mejor_tiempo": item["mejor_tiempo"],
            })

        # 👉 ordenamos: primero puntos, luego tiempo
        ranking.sort(
            key=lambda x: (
                -(x["mejor_puntaje"] or 0),
                x["mejor_tiempo"] or 999999
            )
        )

        return Response(ranking)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_resultados_juego(request, juego_id):

    registros = Registro.objects.filter(juego_id=juego_id)

    data = []

    for r in registros:
        resultado = Resultado.objects.filter(registro=r).first()

        data.append({
            "registro_id": r.id,
            "jugador_id": r.jugador.id,
            "nombre": r.jugador.nombre_completo,
            "nivel": r.jugador.nivel,
            "resultado": {
                "id": resultado.id if resultado else None,
                "puntos": resultado.puntos if resultado else None,
                "tiempo_segundos": resultado.tiempo_segundos if resultado else None,
                "eliminado": resultado.eliminado if resultado else False,
            } if resultado else None
        })

    return Response(data)

@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_set_resultado(request, registro_id):

    puntos = request.data.get("puntos")
    tiempo = request.data.get("tiempo_segundos")
    eliminado = request.data.get("eliminado", False)

    registro = Registro.objects.get(id=registro_id)

    resultado, created = Resultado.objects.get_or_create(
        registro=registro,
        defaults={
            "puntos": puntos,
            "tiempo_segundos": tiempo,
            "eliminado": eliminado
        }
    )

    if not created:
        resultado.puntos = puntos
        resultado.tiempo_segundos = tiempo
        resultado.eliminado = eliminado
        resultado.save()

    return Response({"success": True})

class ResultadosPorJuegoView(APIView):

    permission_classes = [AllowAny]

    def get(self, request, juego_id):

        resultados = Resultado.objects.filter(
            registro__juego_id=juego_id
        )

        serializer = ResultadoSerializer(
            resultados,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)

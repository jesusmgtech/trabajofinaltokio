# Serializadores para API REST

# serializers.py
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Usuario, Jugador, Juego, Registro, Resultado

class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'username', 'email', 'is_admin']

class JugadorSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="usuario.email", read_only=True)

    class Meta:
        model = Jugador
        fields = ['id', 'nombre_completo', 'email', 'nivel']

class JuegoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Juego
        fields = '__all__'

class RegistroSerializer(serializers.ModelSerializer):
    jugador = JugadorSerializer(read_only=True)
    juego = JuegoSerializer(read_only=True)
    class Meta:
        model = Registro
        fields = ['id', 'jugador', 'juego', 'registrado_en', 'activo']

class ResultadoSerializer(serializers.ModelSerializer):
    registro = RegistroSerializer(read_only=True)
    registro_id = serializers.PrimaryKeyRelatedField(
        queryset=Registro.objects.all(), source='registro', write_only=True
    )
    class Meta:
        model = Resultado
        fields = ['id', 'registro', 'registro_id', 'intento', 'tiempo_segundos', 'puntos', 'eliminado', 'creado_en']

class LeaderboardSerializer(serializers.Serializer):
    jugador = serializers.CharField()
    valor = serializers.FloatField()

Usuario = get_user_model()

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Usuario
        fields = ("id", "username", "email", "password")

    def create(self, validated_data):
        user = Usuario.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )
        return user
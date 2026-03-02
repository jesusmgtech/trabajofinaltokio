from django.contrib.auth.models import AbstractUser # Importamos clase base de usuario de Django
from django.db import models
# python manage.py shell en la consola para crear objetos

class Usuario(AbstractUser):
    is_admin = models.BooleanField(default=False) # Extendemos el modelo de usuario para distinguir administradores

LEVEL_CHOICES = [ # Tenemos tuplas, el primer valor es lo que se guarda en la base de datos y el segundo lo que se muestra. Solo hay 3 niveles
    ('amateur', 'Amateur'),
    ('normal', 'Normal'),
    ('experto', 'Experto'),
]

class Juego(models.Model):
    nombre = models.CharField(max_length=100, db_index=True)
    descripcion = models.TextField(blank=True, null=True)
    creado_en = models.DateTimeField(auto_now_add=True, db_index=True) # creamos índice para este cambo en la base de datos
    modo = models.CharField(max_length=20, choices=[('time','Tiempo'),('points','Puntos'),('elim','Eliminación')], default='time', db_index=True)
    # Tenemos la misma estructura en los diferentes juegos gracias a modo
    nivel_minimo = models.CharField(
        max_length=20,
        choices=LEVEL_CHOICES,
        default="amateur"
    )

    finalizado = models.BooleanField(default=False)
    inscripciones_abiertas = models.BooleanField(default=True)
    def __str__(self): return self.nombre

class Jugador(models.Model):
    usuario = models.OneToOneField(Usuario, on_delete=models.CASCADE, related_name='jugador') # onetoonefield exige a cada jugador tener un solo usuario
    # on_deletede=models.CASCADE hace que al borrar usuario se borra el jugador
    nombre_completo = models.CharField(max_length=200)
    # email = models.EmailField(unique=True) PODEMOS USAR jugador.usuario.email, método de Django AbstractUser
    nivel = models.CharField(max_length=20, choices=LEVEL_CHOICES, default='normal')

    def __str__(self):
        return self.nombre_completo

class Registro(models.Model): # Esta clase representa la inscripción en el torneo, y permite a los jugadores registrarse en varios a la vez
    jugador = models.ForeignKey(Jugador, on_delete=models.CASCADE, related_name='registro')
    juego = models.ForeignKey(Juego, on_delete=models.CASCADE)
    registrado_en = models.DateTimeField(auto_now_add=True)
    activo = models.BooleanField(default=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['jugador', 'juego'], name='unique_registro_jugador_juego')] # Esto impide que el participante se registre más de una vez en un mismo juego
        # Restricción de unicidad en la tabla Registro sobre los campos jugador y juego

    def __str__(self):
        return f"{self.jugador.nombre_completo} en {self.juego.nombre}"

class Resultado(models.Model):
    registro = models.ForeignKey(Registro, on_delete=models.CASCADE, related_name='resultados') # Vinculamos el resultado a la inscripción
    intento = models.PositiveIntegerField(default=1)
    tiempo_segundos = models.FloatField(null=True, blank=True)
    puntos = models.IntegerField(null=True, blank=True)
    eliminado = models.BooleanField(default=False)
    creado_en = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-creado_en'] # ordena por creación descendente

    def __str__(self):
        return f"Resultado {self.id} de {self.registro.jugador.nombre_completo}"
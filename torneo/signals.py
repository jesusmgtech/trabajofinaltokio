# Creamos un usuario automáticamente cuando se crea un jugador

from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Jugador, Usuario

@receiver(post_save, sender=Usuario)
def crear_jugador(sender, instance, created, **kwargs):
    if created:
        Jugador.objects.create(usuario=instance)
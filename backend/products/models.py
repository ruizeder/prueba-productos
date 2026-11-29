from decimal import Decimal
from django.core.validators import MinValueValidator
from django.db import models


class Producto(models.Model):
    class Estado(models.TextChoices):
        ACTIVO = 'activo', 'Activo'
        INACTIVO = 'inactivo', 'Inactivo'

    nombre = models.CharField(max_length=120)
    descripcion = models.TextField(blank=True, default='')
    precio = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
    )
    categoria = models.CharField(max_length=80)
    stock = models.IntegerField(validators=[MinValueValidator(0)])
    estado = models.CharField(
        max_length=10,
        choices=Estado.choices,
        default=Estado.ACTIVO,
    )
    fecha_registro = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ['-id']
        verbose_name = 'Producto'
        verbose_name_plural = 'Productos'

    def __str__(self):
        return f'{self.nombre} ({self.categoria})'
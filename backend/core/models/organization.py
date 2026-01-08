from django.db import models
from django.core.validators import EmailValidator


class Organization(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, db_index=True)
    contact_email = models.EmailField(validators=[EmailValidator()])
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'organizations'
        indexes = [
            models.Index(fields=['slug']),
        ]

    def __str__(self):
        return self.name

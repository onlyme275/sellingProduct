from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission

class User(AbstractUser):
    Role_choice = {
        'admin':'Admin',
        'communication':'Communication',
        'student':'Student'
    }
    full_name = models.CharField(max_length=100,blank=True, null=True)
    role = models.CharField(max_length=20, choices=Role_choice, default='admin')

    def __str__(self):
        return f"{self.username} ({self.role})"


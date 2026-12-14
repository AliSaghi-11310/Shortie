from django.db import models
from django.contrib.auth.models import User
# Create your models here.



class ShortLinks(models.Model):
    id = models.AutoField(primary_key=True)
    original_url = models.TextField()
    short_code = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    clicks = models.IntegerField(default=0)
    user = models.ForeignKey(User, on_delete=models.CASCADE , related_name='short_links')
    class Meta:
        db_table = 'links'

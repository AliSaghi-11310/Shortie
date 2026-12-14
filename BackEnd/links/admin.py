from django.contrib import admin
from .models import  ShortLinks
# Register your models here.
@admin.register(ShortLinks)
class ShortLinksAdmin(admin.ModelAdmin):
    list_display = ('id' , 'original_url' , 'created_at' , 'updated_at' , 'short_code' , 'clicks')
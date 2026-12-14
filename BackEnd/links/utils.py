import secrets
import  string
from .models import ShortLinks

def generate_short_code(length=6):
    alphabet = string.ascii_letters + string.digits

    while True:
        code =''.join(secrets.choice(alphabet) for i in range(length))

        if not ShortLinks.objects.filter(short_code=code).exists():
            return code
import string

from django.contrib.auth.models import User
from rest_framework import serializers
from links.models import ShortLinks
from links.utils import generate_short_code
class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'password',
        )
        read_only_fields = ('id',)

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'date_joined',
        )
        read_only_fields = ('id', 'username','date_joined')


class ShortLinksSerializer(serializers.ModelSerializer):
    short_url = serializers.SerializerMethodField()
    custom_alias = serializers.CharField(
        write_only=True,
        required=False,
        max_length=6,
        allow_blank=True
    )

    class Meta:
        model = ShortLinks

        fields = (
            'id',
            'original_url',
            'short_code',
            'custom_alias',
            'user',
            'created_at',
            'updated_at',
            'clicks',
            'short_url'
        )

        read_only_fields = (
            'id',
            'short_code',
            'user',
            'created_at',
            'updated_at',
            'clicks',
        )

    def get_short_url(self, obj):
        request = self.context.get('request')
        return request.build_absolute_uri(f'/{obj.short_code}/')
    def validate_custom_alias(self, value):
        if not value:
            return value

        for char in value:
            if not (char.isalnum() or char in "_-"):
                raise serializers.ValidationError(
                    "Custom alias must be alphanumeric or _-"
                )

        if ShortLinks.objects.filter(short_code=value).exists():
            raise serializers.ValidationError(
                "Custom alias already exists"
            )

        return value

    def create(self, validated_data):
        alias = validated_data.pop('custom_alias', '')

        if alias:
            code = alias
        else:
            code = generate_short_code()

            while ShortLinks.objects.filter(short_code=code).exists():
                code = generate_short_code()

        validated_data['short_code'] = code

        return ShortLinks.objects.create(**validated_data)






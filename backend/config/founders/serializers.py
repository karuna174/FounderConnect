from rest_framework import serializers
from .models import Founder


class FounderSerializer(serializers.ModelSerializer):
    startup_name = serializers.CharField(
        source='startup.name',
        read_only=True
    )

    class Meta:
        model = Founder
        fields = '__all__'
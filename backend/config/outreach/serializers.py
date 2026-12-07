from rest_framework import serializers
from .models import Outreach


class OutreachSerializer(serializers.ModelSerializer):
    founder_name = serializers.CharField(
        source='founder.name',
        read_only=True
    )

    candidate_name = serializers.CharField(
        source='candidate.name',
        read_only=True
    )

    class Meta:
        model = Outreach
        fields = '__all__'
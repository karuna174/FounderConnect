from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Startup
from .serializers import StartupSerializer


@api_view(['GET'])
def startup_list(request):
    startups = Startup.objects.all()

    serializer = StartupSerializer(startups, many=True)

    return Response(serializer.data)

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import CandidateProfile
from .serializers import CandidateProfileSerializer
from .resume_utils import extract_resume_text, extract_skills


@api_view(['GET', 'POST'])
def candidate_profile(request):

    if request.method == 'GET':
        profiles = CandidateProfile.objects.all().order_by('-created_at')
        serializer = CandidateProfileSerializer(profiles, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = CandidateProfileSerializer(data=request.data)

        if serializer.is_valid():
            profile = serializer.save()

            if profile.resume:
                try:
                    extracted_text = extract_resume_text(profile.resume.path)

                    profile.resume_text = extracted_text

                    detected_skills = extract_skills(extracted_text)

                    if detected_skills:
                        profile.skills = ', '.join(detected_skills)

                    profile.save()

                except Exception as error:
                    print("Resume extraction error:", error)

            return Response(
                CandidateProfileSerializer(profile).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

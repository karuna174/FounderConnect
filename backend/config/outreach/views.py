
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone

from .models import Outreach
from .serializers import OutreachSerializer
from founders.models import Founder
from profiles.models import CandidateProfile


@api_view(['GET', 'POST'])
def outreach_list(request):

    if request.method == 'GET':
        outreach = Outreach.objects.select_related(
            'founder', 'candidate'
        ).all().order_by('-created_at')

        serializer = OutreachSerializer(outreach, many=True)
        return Response(serializer.data)

    serializer = OutreachSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(['POST'])
def generate_email(request):

    candidate_id = request.data.get('candidate_id')
    founder_id = request.data.get('founder_id')

    try:
        candidate = CandidateProfile.objects.get(id=candidate_id)
        founder = Founder.objects.select_related('startup').get(
            id=founder_id
        )
    except (CandidateProfile.DoesNotExist, Founder.DoesNotExist):
        return Response(
            {'error': 'Candidate or founder not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    startup = founder.startup

    subject = f"Exploring opportunities at {startup.name}"

    body = f"""Hi {founder.name},

I hope you are doing well.

My name is {candidate.name}, and I am interested in exploring opportunities at {startup.name}.

I have a background in {candidate.education or 'Computer Science'} and experience working with {candidate.skills or 'Python development'}.

I am particularly interested in {candidate.interests or 'software development'}, and I would love to learn more about your work at {startup.name}.

I would appreciate the opportunity to connect and discuss how I could contribute to your team.

Thank you for your time.

Best regards,
{candidate.name}
{candidate.email}
"""

    return Response({
        'candidate_id': candidate.id,
        'founder_id': founder.id,
        'founder_name': founder.name,
        'subject': subject,
        'email_body': body
    })


@api_view(['PATCH'])
def update_outreach_status(request, outreach_id):

    try:
        outreach = Outreach.objects.get(id=outreach_id)
    except Outreach.DoesNotExist:
        return Response(
            {'error': 'Outreach record not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    new_status = request.data.get('status')

    valid_statuses = [
        choice[0] for choice in Outreach.STATUS_CHOICES
    ]

    if new_status not in valid_statuses:
        return Response(
            {'error': 'Invalid status.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    outreach.status = new_status

    if new_status == 'sent' and not outreach.sent_at:
        outreach.sent_at = timezone.now()

    outreach.save()

    serializer = OutreachSerializer(outreach)
    return Response(serializer.data)

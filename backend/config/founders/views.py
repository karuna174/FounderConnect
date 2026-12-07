
import re

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import Founder
from .serializers import FounderSerializer
from profiles.models import CandidateProfile


def split_terms(value):
    if not value:
        return []

    return [
        term.strip().lower()
        for term in re.split(r'[,;\n]', value)
        if term.strip()
    ]


@api_view(['GET'])
def founder_list(request):
    founders = Founder.objects.select_related('startup').all()
    serializer = FounderSerializer(founders, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def founder_matches(request):
    candidate = CandidateProfile.objects.order_by('-created_at').first()

    if not candidate:
        return Response(
            {'error': 'Please create a candidate profile first.'},
            status=status.HTTP_404_NOT_FOUND
        )

    candidate_skills = split_terms(candidate.skills)
    candidate_interests = split_terms(candidate.interests)

    founders = Founder.objects.select_related('startup').all()

    results = []

    for founder in founders:
        startup = founder.startup

        startup_text = ' '.join([
            startup.name or '',
            startup.industry or '',
            startup.description or '',
            startup.stage or '',
            founder.role or '',
            founder.bio or ''
        ]).lower()

        matched_skills = [
            skill for skill in candidate_skills
            if skill in startup_text
        ]

        matched_interests = [
            interest for interest in candidate_interests
            if interest in startup_text
        ]

        skill_score = (
            len(matched_skills) / len(candidate_skills) * 70
            if candidate_skills else 0
        )

        interest_score = (
            len(matched_interests) / len(candidate_interests) * 30
            if candidate_interests else 0
        )

        match_score = round(skill_score + interest_score)

        reasons = []

        if matched_skills:
            reasons.append(
                'Matching skills: ' + ', '.join(matched_skills)
            )

        if matched_interests:
            reasons.append(
                'Matching interests: ' + ', '.join(matched_interests)
            )

        if not reasons:
            reasons.append(
                'Limited keyword overlap with this startup.'
            )

        founder_data = FounderSerializer(founder).data

        founder_data['match_score'] = match_score
        founder_data['matched_skills'] = matched_skills
        founder_data['matched_interests'] = matched_interests
        founder_data['match_reason'] = '. '.join(reasons)

        results.append(founder_data)

    results.sort(
        key=lambda item: item['match_score'],
        reverse=True
    )

    return Response(results)

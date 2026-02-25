from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import IntegrityError, transaction

from .models import Student, Course, Enrollment, Mark
from .serializers import StudentSerializer, CourseSerializer, EnrollmentSerializer, MarkSerializer

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all().order_by("roll_no")
    serializer_class = StudentSerializer

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all().order_by("course_code")
    serializer_class = CourseSerializer

class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.select_related("student", "course").order_by("-enrolled_on")
    serializer_class = EnrollmentSerializer

    def create(self, request, *args, **kwargs):
        student_id = request.data.get("student")
        course_id = request.data.get("course")

        if not student_id or not course_id:
            return Response({"error": "student and course required"}, status=400)

        try:
            with transaction.atomic():
                obj = Enrollment.objects.create(student_id=student_id, course_id=course_id)
            return Response(self.get_serializer(obj).data, status=201)
        except IntegrityError:
            return Response({"error": "Student already enrolled in this course"}, status=409)

class MarkViewSet(viewsets.ModelViewSet):
    queryset = Mark.objects.select_related("enrollment__student", "enrollment__course").all()
    serializer_class = MarkSerializer

    @action(detail=False, methods=["post"])
    def upsert(self, request):
        enrollment_id = request.data.get("enrollment")
        marks = request.data.get("marks")

        if enrollment_id is None or marks is None:
            return Response({"error": "enrollment and marks required"}, status=400)

        try:
            marks = float(marks)
        except ValueError:
            return Response({"error": "marks must be a number"}, status=400)

        if not (0 <= marks <= 100):
            return Response({"error": "marks must be between 0 and 100"}, status=400)

        obj, _ = Mark.objects.update_or_create(
            enrollment_id=enrollment_id,
            defaults={"marks": marks},
        )
        return Response(self.get_serializer(obj).data, status=200)
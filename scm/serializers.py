from rest_framework import serializers
from .models import Student, Course, Enrollment, Mark

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = "__all__"

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = "__all__"

class EnrollmentSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source="student.roll_no", read_only=True)
    student_name = serializers.CharField(source="student.name", read_only=True)
    course_code = serializers.CharField(source="course.course_code", read_only=True)
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Enrollment
        fields = ["id", "student", "course", "enrolled_on",
                  "student_roll", "student_name", "course_code", "course_title"]

class MarkSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source="enrollment.student.roll_no", read_only=True)
    student_name = serializers.CharField(source="enrollment.student.name", read_only=True)
    course_code = serializers.CharField(source="enrollment.course.course_code", read_only=True)
    course_title = serializers.CharField(source="enrollment.course.title", read_only=True)

    class Meta:
        model = Mark
        fields = ["id", "enrollment", "marks", "updated_on",
                  "student_roll", "student_name", "course_code", "course_title"]
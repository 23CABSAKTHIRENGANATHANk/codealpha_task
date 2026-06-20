from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from apps.projects.models import Project, ProjectMember
from apps.tasks.models import Board, Column

User = get_user_model()

class ProjectAPITests(APITestCase):
    def setUp(self):
        # Create users
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='Password123!',
            first_name='Test',
            last_name='User',
            role='member'
        )
        self.other_user = User.objects.create_user(
            username='otheruser',
            email='other@example.com',
            password='Password123!',
            first_name='Other',
            last_name='User',
            role='member'
        )
        
        # Authenticate main user
        self.client.force_authenticate(user=self.user)

    def test_create_project(self):
        url = reverse('project-list')
        data = {
            'title': 'New Project',
            'description': 'Description for the new project',
            'color': '#ff0000',
            'icon': 'folder'
        }
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['success'])
        
        project_data = response.data['data']
        self.assertEqual(project_data['title'], 'New Project')
        self.assertEqual(project_data['color'], '#ff0000')
        
        # Verify project exists in DB
        project = Project.objects.get(id=project_data['id'])
        self.assertEqual(project.owner, self.user)
        
        # Verify owner was added as admin member
        self.assertTrue(ProjectMember.objects.filter(project=project, user=self.user, role='admin').exists())
        
        # Verify default board and columns were created
        board = Board.objects.get(project=project)
        columns = Column.objects.filter(board=board).order_by('order')
        self.assertEqual(columns.count(), 4)
        self.assertEqual(columns[0].title, 'To Do')
        self.assertEqual(columns[1].title, 'In Progress')
        self.assertEqual(columns[2].title, 'Review')
        self.assertEqual(columns[3].title, 'Done')

    def test_list_projects(self):
        # Create a project owned by user
        project1 = Project.objects.create(title='Project 1', owner=self.user)
        ProjectMember.objects.create(project=project1, user=self.user, role='admin')
        
        # Create another project user is member of but does not own
        project2 = Project.objects.create(title='Project 2', owner=self.other_user)
        ProjectMember.objects.create(project=project2, user=self.other_user, role='admin')
        ProjectMember.objects.create(project=project2, user=self.user, role='member')
        
        # Create project user is NOT a member of
        project3 = Project.objects.create(title='Project 3', owner=self.other_user)
        ProjectMember.objects.create(project=project3, user=self.other_user, role='admin')

        url = reverse('project-list')
        response = self.client.get(url, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        
        projects = response.data['data']
        # User should see project1 and project2, but not project3
        self.assertEqual(len(projects), 2)
        project_ids = [p['id'] for p in projects]
        self.assertIn(str(project1.id), project_ids)
        self.assertIn(str(project2.id), project_ids)
        self.assertNotIn(str(project3.id), project_ids)

    def test_get_project_detail(self):
        project = Project.objects.create(title='Project Details', owner=self.user)
        ProjectMember.objects.create(project=project, user=self.user, role='admin')
        
        url = reverse('project-detail', kwargs={'pk': project.id})
        response = self.client.get(url, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['data']['title'], 'Project Details')

    def test_archive_project(self):
        project = Project.objects.create(title='Project Active', owner=self.user, status='active')
        ProjectMember.objects.create(project=project, user=self.user, role='admin')
        
        url = reverse('project-archive', kwargs={'pk': project.id})
        response = self.client.post(url, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['data']['status'], 'archived')
        
        project.refresh_from_db()
        self.assertEqual(project.status, 'archived')

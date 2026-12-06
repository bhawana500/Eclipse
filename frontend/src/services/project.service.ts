import axiosInstance from "@/lib/axios";

import { Project, Task, TaskPriority, TaskStatus } from "@/types/project";

export interface CreateTaskPayload {
    project: number;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    label?: string;
    due_date?: string | null;
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    label?: string;
    due_date?: string | null;
}

class ProjectService {
    async list() {
        const response = await axiosInstance.get<Project[]>("/projects/");
        return response.data;
    }

    async get(id: number) {
        const response = await axiosInstance.get<Project>(`/projects/${id}/`);
        return response.data;
    }

    async create(name: string, description = "") {
        const response = await axiosInstance.post<Project>("/projects/", {
            name,
            description,
        });
        return response.data;
    }

    async update(id: number, payload: { name?: string; description?: string }) {
        const response = await axiosInstance.patch<Project>(
            `/projects/${id}/`,
            payload
        );
        return response.data;
    }

    async remove(id: number) {
        await axiosInstance.delete(`/projects/${id}/`);
    }

    async createTask(payload: CreateTaskPayload) {
        const response = await axiosInstance.post<Task>("/tasks/", payload);
        return response.data;
    }

    async updateTask(id: number, payload: UpdateTaskPayload) {
        const response = await axiosInstance.patch<Task>(`/tasks/${id}/`, payload);
        return response.data;
    }

    async removeTask(id: number) {
        await axiosInstance.delete(`/tasks/${id}/`);
    }
}

const projectService = new ProjectService();
export default projectService;

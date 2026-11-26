"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { revalidatePath } from "next/cache";

// --- Phases ---

export async function getTimelinePhases(eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.timelinePhase.findMany({
    where: { eventId },
    include: {
      tasks: {
        include: {
          assignees: { include: { staff: { include: { talent: { include: { user: true } } } } } },
          dependencies: true
        },
        orderBy: { order: 'asc' }
      }
    },
    orderBy: { order: 'asc' }
  });
}

export async function createPhase(eventId: string, title: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const count = await prisma.timelinePhase.count({ where: { eventId } });

  const phase = await prisma.timelinePhase.create({
    data: {
      eventId,
      title,
      order: count,
      color: "blue"
    }
  });
  revalidatePath(`/events/${eventId}/edit/agenda`);
  return phase;
}

export async function deletePhase(phaseId: string, eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  await prisma.timelinePhase.delete({ where: { id: phaseId } });
  revalidatePath(`/events/${eventId}/edit/agenda`);
}

// --- Tasks ---

export async function createTask(phaseId: string, data: any, eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const count = await prisma.timelineTask.count({ where: { phaseId } });

  const task = await prisma.timelineTask.create({
    data: {
      phaseId,
      title: data.title,
      description: data.description,
      startTime: new Date(data.startTime),
      endTime: new Date(data.endTime),
      order: count,
      resources: JSON.stringify(data.resources || []),
    }
  });

  // Assign staff
  if (data.assigneeIds && data.assigneeIds.length > 0) {
    await prisma.taskAssignee.createMany({
      data: data.assigneeIds.map((staffId: string) => ({
        taskId: task.id,
        staffId
      }))
    });
  }

  revalidatePath(`/events/${eventId}/edit/agenda`);
  return task;
}

export async function updateTaskOrder(taskId: string, newPhaseId: string, newOrder: number, eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  await prisma.timelineTask.update({
    where: { id: taskId },
    data: {
      phaseId: newPhaseId,
      order: newOrder
    }
  });
  revalidatePath(`/events/${eventId}/edit/agenda`);
}

export async function deleteTask(taskId: string, eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  await prisma.timelineTask.delete({ where: { id: taskId } });
  revalidatePath(`/events/${eventId}/edit/agenda`);
}

export async function syncAgenda(eventId: string, steps: any[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  // This is a simplified sync that wipes and recreates phases and tasks
  // to ensure the order and structure match the editor.
  // In a production app, you'd want a more surgical update.
  
  await prisma.$transaction(async (tx) => {
    // Delete existing phases (will cascade to tasks)
    await tx.timelinePhase.deleteMany({ where: { eventId } });

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const phase = await tx.timelinePhase.create({
        data: {
          id: step.id.length > 20 ? step.id : undefined, // Keep ID if it's a cuid, otherwise let prisma generate
          eventId,
          title: step.title,
          order: i,
          color: "blue"
        }
      });

      if (step.children && step.children.length > 0) {
        for (let j = 0; j < step.children.length; j++) {
          const child = step.children[j];
          await tx.timelineTask.create({
            data: {
              id: child.id.length > 20 ? child.id : undefined,
              phaseId: phase.id,
              title: child.title,
              description: child.description,
              startTime: child.date ? new Date(child.date) : new Date(),
              endTime: child.date ? new Date(child.date) : new Date(),
              order: j,
              resources: JSON.stringify([]),
            }
          });
        }
      }
    }
  });

  revalidatePath(`/events/${eventId}/edit/agenda`);
  return { success: true };
}

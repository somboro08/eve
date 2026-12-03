"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { ProgramType, ProgramVisibility } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function getPrograms() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.program.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      _count: {
        select: {
          applications: true,
        }
      },
      statuses: true,
      phases: true,
      collectionForms: {
        include: { form: { include: { _count: { select: { responses: true } } } } },
        orderBy: { order: "asc" },
      },
    },
    orderBy: {
      createdAt: "desc",
    }
  });
}

export async function getProgramStats() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const programs = await prisma.program.findMany({
    where: { userId: session.user.id },
    include: {
      applications: {
        select: {
          id: true,
          status: true,
          createdAt: true,
        }
      }
    }
  });

  const totalApplications = programs.reduce((acc, p) => acc + p.applications.length, 0);
  const activePrograms = programs.filter(p => p.status === "PUBLISHED" || p.status === "IN_PROGRESS").length;
  
  const completionRate = totalApplications
    ? Math.round(programs.reduce((acc, program) => acc + program.applications.filter((application) => application.status !== null).length, 0) / totalApplications * 100)
    : 0;

  return {
    totalPrograms: programs.length,
    activePrograms,
    totalApplications,
    completionRate,
    programTypes: {
      CALL_FOR_APPLICATIONS: programs.filter(p => p.type === "CALL_FOR_APPLICATIONS").length,
      CALL_FOR_PROJECTS: programs.filter(p => p.type === "CALL_FOR_PROJECTS").length,
      COMPETITION: programs.filter(p => p.type === "COMPETITION").length,
    }
  };
}

export async function createProgram(data: {
  title: string;
  type: ProgramType;
  description?: string;
  subtitle?: string;
  startDate?: string;
  endDate?: string;
  validationDeadline?: string;
  resultsDate?: string;
  visibility?: ProgramVisibility;
  isIndividual?: boolean;
  maxParticipantsPerTeam?: number;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const program = await prisma.program.create({
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      validationDeadline: data.validationDeadline ? new Date(data.validationDeadline) : null,
      resultsDate: data.resultsDate ? new Date(data.resultsDate) : null,
      userId: session.user.id,
      status: "DRAFT",
      visibility: "PUBLIC",
    }
  });

  revalidatePath("/programs");
  return program;
}

export async function getProgramById(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.program.findUnique({
    where: {
      id,
      userId: session.user.id,
    },
    include: {
      statuses: { orderBy: { order: "asc" } },
      criteria: { orderBy: { createdAt: "asc" } },
      phases: { orderBy: { order: "asc" } },
      form: true,
      collectionForms: {
        include: { form: { include: { _count: { select: { responses: true } } } } },
        orderBy: { order: "asc" },
      },
      _count: {
        select: {
          applications: true,
        }
      }
    }
  });
}

export async function updateProgramStatuses(programId: string, statuses: { name: string, color: string, order: number }[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Simple implementation: delete and recreate or upsert
  await prisma.programStatus.deleteMany({ where: { programId } });
  
  return await prisma.programStatus.createMany({
    data: statuses.map(s => ({ ...s, programId }))
  });
}

export async function updateProgramCriteria(programId: string, criteria: { name: string, weight: number, maxScore: number }[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  await prisma.programCriterion.deleteMany({ where: { programId } });
  
  return await prisma.programCriterion.createMany({
    data: criteria.map(c => ({ ...c, programId }))
  });
}

export async function createProgramForm(programId: string, name: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const form = await prisma.form.create({
    data: {
      name,
      userId: session.user.id,
      status: "draft",
    }
  });

  const program = await prisma.program.findFirst({ where: { id: programId, userId: session.user.id } });
  if (!program) throw new Error("Program not found");
  await prisma.$transaction([
    prisma.programForm.create({ data: { programId, formId: form.id, purpose: "APPLICATION", order: 0 } }),
    prisma.program.update({ where: { id: programId }, data: { formId: form.id } }),
  ]);

  return form;
}

export async function getProgramApplications(programId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.programApplication.findMany({
    where: { programId },
    include: {
      user: true,
      status: true,
      formResponse: true,
      evaluations: true,
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function updateApplicationStatus(applicationId: string, statusId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.programApplication.update({
    where: { id: applicationId },
    data: { statusId }
  });
}

export async function getApplicationById(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.programApplication.findUnique({
    where: { id },
    include: {
      user: true,
      status: true,
      formResponse: true,
      evaluations: true,
      program: {
        include: {
          criteria: true,
          statuses: true,
        }
      }
    }
  });
}

export async function submitEvaluation(applicationId: string, evaluations: { criterionId: string, score: number, comment?: string }[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Create or update evaluations
  for (const eval_item of evaluations) {
    await prisma.programEvaluation.upsert({
      where: {
        applicationId_evaluatorId_criterionId: {
          applicationId,
          evaluatorId: session.user.id!,
          criterionId: eval_item.criterionId
        }
      },
      update: {
        score: eval_item.score,
        comment: eval_item.comment
      },
      create: {
        applicationId,
        evaluatorId: session.user.id!,
        criterionId: eval_item.criterionId,
        score: eval_item.score,
        comment: eval_item.comment
      }
    });
  }

  // Recalculate total score
  const allEvals = await prisma.programEvaluation.findMany({
    where: { applicationId }
  });
  
  const totalScore = allEvals.reduce((acc, curr) => acc + curr.score, 0) / allEvals.length;

  await prisma.programApplication.update({
    where: { id: applicationId },
    data: { score: totalScore }
  });

  return { success: true, score: totalScore };
}

export async function getProgramMessages(programId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.programMessage.findMany({
    where: { programId },
    include: {
      recipient: true,
      sender: true,
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function sendProgramEmail(data: {
  programId: string;
  recipientEmail: string;
  recipientId?: string;
  subject: string;
  content: string;
  category?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  try {
    // Note: In a real environment, you'd import sendEmail from '@/lib/email'
    // For now, we'll simulate the call and track in DB
    
    // const { sendEmail } = await import("@/lib/email");
    // await sendEmail({ to: data.recipientEmail, subject: data.subject, html: data.content });

    return await prisma.programMessage.create({
      data: {
        programId: data.programId,
        senderId: session.user.id!,
        recipientId: data.recipientId,
        recipientEmail: data.recipientEmail,
        subject: data.subject,
        content: data.content,
        type: "EMAIL",
        category: data.category || "MANUAL",
        status: "SENT",
      }
    });
  } catch (error) {
    console.error("Failed to send program email:", error);
    return await prisma.programMessage.create({
      data: {
        programId: data.programId,
        senderId: session.user.id!,
        recipientId: data.recipientId,
        recipientEmail: data.recipientEmail,
        subject: data.subject,
        content: data.content,
        type: "EMAIL",
        category: data.category || "MANUAL",
        status: "FAILED",
      }
    });
  }
}

export async function getProgramDetailedStats(programId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const [program, applications] = await Promise.all([
    prisma.program.findUnique({
      where: { id: programId },
      include: { statuses: { orderBy: { order: "asc" } }, criteria: true }
    }),
    prisma.programApplication.findMany({
      where: { programId },
      include: { status: true, evaluations: true }
    })
  ]);

  if (!program) throw new Error("Program not found");

  const funnel = program.statuses.map(status => ({
    name: status.name,
    count: applications.filter(app => app.statusId === status.id).length
  }));

  const scores = applications.map(app => app.score || 0);
  const averageScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  const scoreDistribution = [
    { range: "0-5", count: scores.filter(s => s < 5).length },
    { range: "5-10", count: scores.filter(s => s >= 5 && s < 10).length },
    { range: "10-15", count: scores.filter(s => s >= 10 && s < 15).length },
    { range: "15-20", count: scores.filter(s => s >= 15).length },
  ];

  return {
    totalApplications: applications.length,
    averageScore,
    funnel,
    scoreDistribution,
    recentApplications: applications.slice(0, 5),
  };
}

export async function closeProgram(programId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.program.update({
    where: { id: programId },
    data: { status: "CLOSED" }
  });
}

export async function getFormById(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.form.findUnique({
    where: { id, userId: session.user.id }
  });
}

export async function createForm(data: { name: string, content: any, status?: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.form.create({
    data: {
      name: data.name || "Formulaire sans titre",
      content: data.content,
      status: data.status || "draft",
      userId: session.user.id,
    }
  });
}

export async function updateForm(id: string, data: { name?: string, content: any, status?: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await prisma.form.update({
    where: { id, userId: session.user.id },
    data: {
      name: data.name,
      content: data.content,
      status: data.status,
      updatedAt: new Date()
    }
  });
}

export async function getProgramWinners(programId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const winnerStatuses = await prisma.programStatus.findMany({
    where: {
      programId,
      name: { contains: 'Accept' }
    }
  });

  return await prisma.programApplication.findMany({
    where: {
      programId,
      statusId: { in: winnerStatuses.map(s => s.id) }
    },
    include: {
      user: true,
      status: true
    }
  });
}





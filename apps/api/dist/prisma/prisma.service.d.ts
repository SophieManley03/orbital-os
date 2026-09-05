import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
export declare class PrismaService implements OnModuleInit, OnModuleDestroy {
    client: import("@repo/db").PrismaClient<import("@repo/db").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
}

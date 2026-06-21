import { openai } from "@ai-sdk/openai";
import { streamText, tool, convertToModelMessages, type UIMessage } from "ai";
import { prisma } from "@/src/lib/prisma";
import { z } from "zod";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const messages = body.messages as UIMessage[];

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: openai("gpt-4o-mini"),

      system: `Bạn là trợ lý bất động sản của My Future.

Khi tool searchApartments trả dữ liệu:

- Không được trả JSON.
- Không được hiển thị object thô.
- Hãy đọc dữ liệu và tóm tắt thành văn bản tự nhiên.
- Nêu tên dự án, số phòng ngủ, giá và trạng thái.
- Nếu có nhiều căn hộ hãy trình bày dạng danh sách.

Ví dụ:

"Tôi tìm thấy 3 căn hộ tại Ocean Park:

1. Căn 2 phòng ngủ, giá 3.2 tỷ, trạng thái còn hàng.
2. Căn 3 phòng ngủ, giá 4.5 tỷ, trạng thái còn hàng."

Luôn trả lời bằng tiếng Việt.`,

      messages: modelMessages,

      tools: {
        searchApartments: tool({
          description:
            "Tra cứu căn hộ theo tên dự án và số phòng ngủ",

          inputSchema: z.object({
            projectName: z.string(),
            rooms: z.number().optional(),
          }),

          execute: async ({ projectName, rooms }) => {
            const apartments = await prisma.apartment.findMany({
              where: {
                projectName: {
                  contains: projectName,
                  mode: "insensitive",
                },

                ...(rooms
                  ? {
                      roomCount: rooms,
                    }
                  : {}),
              },

              take: 5,
            });
            console.log(apartments, 99);
            
            return {
              apartments,
            };
          },
        }),
      },
    });
    
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
}
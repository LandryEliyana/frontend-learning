// 1. instanceof 类型收窄
function formatDate(value: Date | string) {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return value.toUpperCase();
}

console.log(formatDate("hello"));

// 是否能通过类型检查？输出什么？   -- 能通过。输出 HELLO
// instanceof 如何帮助 TypeScript 缩小类型？   -- instanceof 判断对象是否是某个类的实例：value instanceof Date 成立时，TypeScript 会将 value 缩小为 Date。
//                                             因此可以调用 toISOString()；条件不成立时，value 是 string，就可以调用 toUpperCase()
// 为什么 typeof 不适合直接区分 Date 和普通对象？   -- 因为 javascript 中使用 typeof 判断 Date 和普通对象返回的都是 object

// 2. 判别联合类型
type LoadState =
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; message: string };

function render(state: LoadState) {
  if (state.status === "success") {
    return state.data.join(",");
  }

  if (state.status === "error") {
    return state.message;
  }

  return "Loading...";
}

console.log(
  render({
    status: "success",
    data: ["Vue", "React"]
  })
);

// 是否能通过类型检查？输出什么？   -- 能通过，输出 Vue,React
// 为什么只判断 status 就能安全访问 data？   -- 因为只有 state 属性值为 success 的对象有 data 属性 ❌
//                                          status 是判别属性，每种状态对应一个确定的对象类型。 ✅
// 为什么这种类型设计比简单地将 data、message 都设为可选属性更严谨？  -- 因为它能保证状态和数据之间的对应关系，避免出现无效状态。
  // 如果写成可选状态，如：
  // type LooseState = {
  //   status: "loading" | "success" | "error";
  //   data?: string[];
  //   message?: string;
  // };
  // 那么每次访问 data 或 message 前都要额外判断是否存在，而且类型本身无法保证 success 一定有 data、error 一定有 message。
// 如何将这种设计用于后续的 AI 聊天消息状态管理？ 
/*
  可以用同样的判别联合表示 AI 聊天消息状态：
  type ChatMessage = 
    | {
        role: "user"
        content: string
      }
    | {
        role: "assistant"
        status: "loading"
      }
    | {
        role: "assistant"
        status: "streaming"
        content: string
      }
    | {
        role: "assistant"
        status: "success"
        content: string
        usage?: {
          inputTokens: number
          outputToken: number
        }
      }
    | {
        role: "assistant"
        status: "error"
        message: string
      }
  使用时根据 status 进行类型收窄：
  function renderMessage(message: ChatMessage) {
    if (message.role === "user") {
      return message.content;
    }

    if (message.status === "loading") {
      return "AI 正在思考...";
    }

    if (message.status === "error") {
      return `请求失败：${message.message}`;
    }

    return message.content;
  }
*/ 

// 3. 类型断言不会转换运行时值
const input = "123" as unknown as number;

console.log(typeof input);
console.log(input + 1);

// 代码能否通过类型检查？   -- 能通过
// 两次输出分别是什么？    -- 第一次是 number，第二次是 124 ❌
//                         第一次是 string，第二次是字符串 1231 ✅
// 为什么 as number 不等同于 Number(input)？   -- as number 只是改变 TypeScript 的静态类型信息，不会改变 Javascript 运行时的值，
//                                             而 Number(input) 会真正执行类型转换
// 双重类型断言可能带来什么风险？  -- 双重类型断言可能掩盖真实的类型错误。TypeScript 会按照断言后的类型检查代码，但运行时的值可能仍然不是该类型，
//                               最终导致或运行时异常                     

// 4. satisfies 的作用
type Config = {
  mode: "dev" | "prod";
  retry: number;
};

const config = {
  mode: "dev",
  retry: 3
} satisfies Config;

config.mode = "prod";

// config 是否满足 Config 类型约束？   -- 满足
// 最后一行是否能通过类型检查？   -- 不能。satisfies 会检查对象是否满足 Config，但不会把 config 的类型直接改成 Config，
//                              所以这里的 config.mode 仍被推断为字面量类型，因此不能赋值为 prod
// satisfies 与显式声明 const config: Config = ... 有什么区别？  -- 显式类型声明的区别会让 config.mode 的类型变成 "dev" | "prod"，
//                                                              使用 satisfies 只检查对象是否符合 Config，同时尽量保留对象自身更具体的类型信息。
// satisfies 会不会在运行时自动校验从接口获取的 JSON？   -- 不会。它只在 TypeScript 编译阶段进行检查，编译后会被移除

// 5. never 与穷尽性检查
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;

    case "square":
      return shape.side ** 2;

    default: {
      const impossible: never = shape;
      return impossible;
    }
  }
}

// 当前代码能否通过类型检查？   -- 能通过
// never 代表什么？    -- never 表示不可能出现的值，在这里它表示 shape 不可能是除了 circle 和 square 外的其他值 
// 如果给 Shape 增加 { kind: "triangle"; base: number; height: number }，但不增加新的 case，会发生什么？   -- default 分支会报错，提醒开发者补充三角形的处理逻辑
// 为什么穷尽性检查适合处理前端业务状态？  -- 因为前端业务状态经常会增加，never 检查可以在编译阶段提醒所有相关代码补充处理逻辑
// void 与 never 的区别是什么？   -- void 表示函数正常执行结束，但是没有有意义的返回值；never 表示函数永远不会正常结束，或者根本不可能有返回值
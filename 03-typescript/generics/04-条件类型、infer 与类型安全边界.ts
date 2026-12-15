// 1. 条件类型基础
type IsString<T> = T extends string ? true : false;

type A = IsString<"hello">;
type B = IsString<number>;

const a: A = false;
const b: B = false;

// IsString<T> 的作用是什么？ -- 判断 T 是否是 string 类型的继承 ❌
//                             如果 T 是 string 类型或其子类型，结果为 true，否则为 false。extends 表示 “类型是否满足约束”
// A 和 B 分别是什么类型？  -- A 是字面量类型 true，B 是字面量类型 false
// 哪一行赋值存在类型错误？  -- a 的赋值存在错误，因为 A 类型应该是 true
// 条件类型与 JavaScript 运行时的三元表达式有什么区别？  -- 条件类型只在 TypeScript 的类型系统中运行，用于计算或选择类型，它不会生成 Javascript 代码，也不会在运行时判断真实数据；
//                                                   Javascript 三元表达式则是在运行时根据实际值执行

// 2. 分布式条件类型
type ToArray<T> = T extends unknown ? T[] : never; // 任何类型都满足 extends unknown，所以永远走 T[]，never 分支只是为了满足语法条件

type Result = ToArray<string | number>;

const a1: Result = ["a", "b"];
const b1: Result = [1, 2];
const c1: Result = ["a", 1];

// Result 最终是什么类型？  -- Result 是数组类型 ❌
//                          Result 的类型是 string[] | number[]。因为 T 是裸型参数（没被元组、数组等包起来），条件类型会对联合类型进行分布式处理，
//                          也就是把传入的联合类型拆成单个成员，逐个代入计算，再把结果联合起来
// 哪些赋值可以通过类型检查？  -- a1 和 b1 可以通过，c1 不可以通过，因为类型是 Result 的值中的每一个元素都必须是相同的类型 ❌
//                           c1 同时包含字符串和数字，既不是 string[]，也不是 number[]，所以 c1 的赋值会报错 ✅
// 为什么条件类型可能对联合类型进行分布式处理？  -- 当条件类型的左侧直接使用裸型参数时，TypeScript 会把联合类型拆开，分别计算每个成员，最后再合并结果。
// 如果将条件改成 [T] extends [unknown]，类型结果会发生什么变化？  -- 此时 T 被元组包裹，不再是裸型参数，因此会关闭分布式处理，整个联合类型回作为一个整体参与判断，
//                                                             所以 Result 的类型是 (string | number)[]

// 为什么理解分布式条件类型对于手写 Exclude、Extract 等工具类型很重要？
/*
  因为这些工具类型的核心实现依赖于条件类型对联合类型的分布式处理机制。
  1. 当条件类型的 extends 左侧是一个裸型参数，并且传入的类型参数是联合类型时，TypeScript 会将联合类型拆分成各个成员，
  分别进行条件判断，最后将结果重新组合成联合类型。
  2. Exclude<T, U> 的实现是 T extends U ? never : T。它会遍历联合类型 T 中的各个成员，将能够赋值给 U 的成员转换为 never，保留其他成员。
  3. Extract<T, U> 的实现则是 T extends U ? T : never，它保留能够赋值给 U 的成员，排除其他成员。
  4. 由于 never 在联合类型中会被消除，所以这两个工具类型能够实现联合类型成员的过滤。
  5. 如果使用 [T] extends [U] 这样的元组包裹方式，条件类型就不会发生分布，而是对整个联合类型进行判断，此时结果可能完全不同。
*/

// 3. infer 推断类型
type UnwrapPromise<T> =
  T extends Promise<infer U> ? U : T;  // infer U 中的 U 表示一个待推断的变量类型

type A1 = UnwrapPromise<Promise<number>>;  // 传入 Promise<number>，number 就成了 Promise<infer U> 中的 U 了
type B1 = UnwrapPromise<string>;  // 传入的是 string，不是 Promise<>，所以保持为 string 

const a2: A1 = 100;
const b2: B1 = 123;

// infer U 的作用是什么？  -- 用于在条件类型中“推断并提取”某个类型。T extends Promise<infer U> ? U : T 表示如果 T 是 Promise<某种类型>，
//                          就把 Promise 内部的类型提取出来，并命名为 U，最终返回为 U，否则返回原类型 T
// A1、B1 分别是什么类型？  -- A1 是 number，B1 是 string
// 哪个赋值存在类型错误？  -- b2 的赋值存在类型错误，因为 B1 应该是 string 类型
// 这个工具类型能否完全正确地展开多层嵌套 Promise？  -- 不能完全展开，只能展开一层，如果有多层 Promise 的话，只能提取出最外层 Promise 中的类型

// 4. Awaited 类型
type Result1 = Awaited<
  Promise<Promise<{
    id: number;
    name: string;
  }>>
>;

const user: Result1 = {
  id: "1",
  name: "Alice"
};

// Awaited<T> 的作用是什么？  -- 用于获取异步类型最终得到的结果类型。它可以递归展开嵌套的 Promise
// Result1 最终是什么类型？  -- Result1 最终类型是 {id: number; name: string}
// 当前对象能否通过类型检查？  -- 不能，因为 Result1 要求 id 属性必须是 number 类型
// Awaited<T> 与仅展开一层 Promise<T> 的简单条件类型有什么区别？  -- Awaited<T> 会递归展开，直到得到最终结果类型；此外 Awaited<T> 还能够处理 null、undefined 以及
//                                                            类似 Promise 的 thenable 类型，实际用途更完善
// 为什么这个工具类型适合分析异步函数的最终结果？  -- 异步函数即使返回普通值，实际返回类型也会被包装成 Promise，如：
/*
  async function getUser() {
    return {
      id: 1,
      name: "Alice"
    };
  }
  其返回类型类似于 
  Promise<{
    id: number;
    name: string;
  }>
  可以使用 type User = Awaited<ReturnType<typeof getUser>>，得到 await getUser() 最终返回的对象类型：
  type User = {
    id: number;
    name: string;
  };
  因此，Awaited<T> 很适合提取异步函数、接口请求或多层 Promise 最终产生的数据类型
*/

// 5. 泛型 API 返回类型的安全性
interface User {
  id: number;
  name: string;
}

async function getData<T>(
  url: string
): Promise<T> {
  const response = await fetch(url);

  return response.json();
}

async function main() {
  const user = await getData<User>(
    "/api/user"
  );

  console.log(user.name.toUpperCase());
}

// 在题目给定的类型检查环境中，这段代码能否通过编译？  -- 能通过编译。一般情况 TypeScript 会认为 user 的类型是 User，所以 user.name.toUpperCase() 可以通过类型检查，
//                                               不过某些较新的 TypeScript 类型定义可能将 response.json() 的返回值声明为 unknown，这种情况下需要先进行类型验证
// getData<User>() 是否意味着服务器一定会返回符合 User 类型的数据？  -- 不意味着。getData<User> 只是告诉 TypeScript：调用方希望把返回结果当作 User 类型使用，
//                                                               它不会改变服务器返回的数据，也不会自动验证数据结构
// 为什么 response.json() 的类型会影响这里的类型安全？  -- response.json() 获取的是外部数据，TypeScript 无法仅凭编译期信息确定它的真实结构
// 如果服务器返回 { id: 1, name: null }，可能发生什么？  -- response.json() 可以将其解析成 JavaScript 对象，但它不验证该对象是否符合 User 类型，TypeScript 可能仍认为 user 是 User，
//                                                     因此 user.name.toUpperCase() 能通过编译；但运行时 name 实际是 null，
// 如何改造函数，既保留泛型返回值，又验证运行时数据？  -- 可以传入一个运行时类型守卫：
/*
function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const data = value as Record<string, unknown>;

  return (
    typeof data.id === "number" &&
    typeof data.name === "string"
  );
}

async function getData<T>(
  url: string,
  validate: (value: unknown) => value is T
): Promise<T> {
  const response = await fetch(url);
  const data: unknown = await response.json();

  if (!validate(data)) {
    throw new Error("服务器返回的数据格式不正确");
  }

  return data;
}

async function main() {
  const user = await getData("/api/user", isUser);

  console.log(user.name.toUpperCase());
}
只有通过 isUser 验证的数据，才会被当作 User 返回
*/
// 为什么单纯增加一次 as User 不是可靠的解决方案？  -- const data = await response.json() as User 只是告诉 TypeScript：请相信我，这个数据是 User，
//                                              它不会真的检查 id 是否是数字，name 是否是字符串，属性是否确实以及是否出现了 null。所以 as User 只是类型断言，不是运行时验证。

// 如果你负责一个 Vue 3 + TypeScript 项目的 API 请求层，会在哪里放置运行时数据校验逻辑？
/*
  我会将运行时数据校验放在 API 层的数据接入边界，具体是在响应数据完成解析之后、进入业务逻辑或状态管理之前。
  首先，TypeScript 的 interface、type 和泛型只能提供静态类型检查，并不能保证后端实际返回的数据符合类型声明。因此，我会将未经验证的响应数据视为 unknown。
  其次，我会将 API 请求层划分为通用 HTTP 请求层和具体业务 API 层。通用请求层负责请求发送、认证、HTTP 状态码处理、JSON 解析以及通用异常处理；
  具体业务 API 层负责根据不同接口的 Schema 进行运行时数据校验。
  对于简单的数据结构，可以使用自定义类型守卫；对于复杂的数据结构，我倾向于使用 Zod 等 Schema 校验工具，并通过 Schema 自动推导 TypeScript 类型，
  减少静态类型定义与运行时校验规则之间的不一致。
  如果校验成功，就将具有明确类型的数据返回给 Pinia、Composable 或 Vue 组件；如果校验失败，就统一抛出数据校验异常，
  由上层根据业务场景进行错误提示或降级处理。
  我不建议将完整的数据结构校验分散在各个组件中，因为这样会产生重复代码，也可能导致校验标准不一致。
  因此，我的设计原则是：在系统边界校验不可信数据，在系统内部使用经过验证的明确类型，同时将通用请求逻辑与具体业务数据校验分离。
*/

export {}
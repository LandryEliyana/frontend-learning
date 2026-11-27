// 1. 类型推断与重新赋值
let age = 18;

age = "18";

console.log(age);

// TypeScript 会推断 age 是什么类型？ -- number
// 是否能通过类型检查？  -- 不能
// 如果希望变量既能存储数字也能存储字符串，应该如何声明？ -- age: number | string

// 类型推断与显式类型注解，应该如何选择？
/*
  类型推断与显式类型注释并不是相互替代的关系，而是应该根据具体场景进行选择。
  1. 类型推断时指 TypeScript 编译器根据变量的初始值、函数返回值以及上下文等信息，自动推导出相应的类型。
  当类型明确且推断结果符合预期时，会优先使用类型推断，减少冗余代码。
  2. 显式类型注解是指开发者主动声明变量、函数参数或返回值的类型。当类型无法准确推断、推断结果过于宽泛或过于狭窄时，
  就需要显式类型注解。
  3. 对于函数参数、公共 API、模块之间的数据交互、后端接口的数据结构等场景，通常倾向于使用显示类型声明，
  因为它能够明确接口契约，提高代码的可读性和可维护性。
  4. 对于局部变量、具有明确初始值的变量，以及逻辑简单的函数返回值，可以优先使用类型推断。
  因此，能够准确推断的地方优先推断，需要明确类型约束和接口契约的地方使用显式类型注解。
*/

// 2. const、let 与字面量类型
let status1 = "pending";

const status2 = "pending";

status1 = "success";
status2 = "success";

// status1 和 status2 分别被推断成什么类型？  -- status1 被推断为字符串类型，status2 被推断为字面量类型 "pending"
// 哪个赋值会报错？为什么？  -- status2 会报错，因为 status 是被 const 声明的变量，不能重新赋值；同时它的类型是字面量类型 "pending"，也不能被赋值为字符串
// string 和字符串字面量类型 "pending" 有什么区别？  -- string 表示任意字符串，但字符串字面量类型 "pending" 表示只能是固定字符串 "pending"

// 为什么字面量类型特别适合表示任务状态、按钮类型和请求状态？

// 3. 联合类型与控制流分析
let value: string | number = "hello";

if (typeof value === "string") {
  console.log(value.toUpperCase());
}

value = 100;

console.log(value.toFixed(2));

// 能否通过 TypeScript 类型检查？  -- 能
// 两次 console.log() 分别输出什么？  -- 第一次输出 HELLO，第二次输出 100.00
// 为什么联合类型变量在不同代码位置允许调用不同的方法？ 
// -- value 第一次赋值时是 string 类型，所以可以调用字符串的方法；第二次赋值时 TypeScript 知道它是 number 类型，所以可以调用数字方法

// 4. any 与运行时风险
let value1: any = "hello";

console.log(value1.toUpperCase());

value1 = 123;

console.log(value1.toUpperCase());

// TypeScript 是否会报错？ -- 不会
// JavaScript 执行过程中会发生什么？ -- 第二次赋值后的 value1 没有 toUpperCase 方法，会抛出 TypeError: value1.toUpperCase is not a function
// 为什么大量使用 any 可能削弱 TypeScript 的价值？ -- 因为使用 any 会绕过编译阶段对于类型的检查，导致本来编译阶段就能发现的错误要等到运行的时候才会暴露出来

// 如果后端返回的数据结构不确定，是否应该直接使用 any？
/*
  如果后端返回的数据结构不稳定，不建议直接使用 any，而是优先考虑使用 unknown。
  1. any 相当于在该值的使用过程中绕过 TypeScript 的类型检查。使用 any 后，可以直接访问任意属性、调用任意方法，
  即使这些操作在运行时可能产生错误，编译器也不会进行有效提示。
  2. unknown 表示当前值的类型未知。它可以接收任意类型的值，但在使用前，必须通过 typeof、instanceof、
  自定义类型守卫等方式进行类型收窄，因此比 any 更安全。
  3. 如果后端数据具有明确的接口契约，我会使用 interface 或 type 定义数据结构，但 TypeScript 的类型声明只在编译阶段起作用，
  并不能保证后端实际返回的数据符合声明。
  4. 对于不可信的外部数据，我会在运行时使用类型守卫或 Zod 等 Schema 校验工具进行验证，校验通过后再交给业务逻辑使用。
*/ 

// 5. unknown 的使用限制
let value2: unknown = "hello";

console.log(value2.toUpperCase());

// TypeScript 是否允许直接调用 toUpperCase()？ -- 不允许
// 如果不允许，应该怎样修改代码？ -- 应该先将变量的类型收窄到 string 类型
// unknown 相比 any 的安全性体现在哪里？  -- unknown 可以接收任意类型的值，但使用前必须做类型判断或类型断言，而 any 会跳过类型检查
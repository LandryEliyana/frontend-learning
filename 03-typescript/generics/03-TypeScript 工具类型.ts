// 1. Partial 与可选属性
interface User {
  id: number;
  name: string;
  age: number;
}

type UpdateUser = Partial<User>;

const update1: UpdateUser = {
  name: "Alice"
};

const update2: UpdateUser = {};

const update3: UpdateUser = {
  age: "20"
};

// Partial<User> 做了什么？  -- 将 User 中的所有属性变成可选的
// 哪些声明符合类型要求？  -- update1 和 update2 符合类型要求，age 属性如果存在则必须是 number 类型
// 为什么 Partial<T> 适合更新对象的业务场景？  -- 更新对象时，通常只需要提交需要修改的字段，不需要传递完整的对象
// Partial<T> 是否会自动将嵌套对象中的所有属性也变成可选？  -- 不可以，Partial<T> 只会对第一层属性生效

// 2. Pick 与 Omit
interface User {
  id: number;
  name: string;
  password: string;
  email: string;
}

type PublicUser = Omit<User, "password">;

type LoginInfo = Pick<
  User,
  "email" | "password"
>;

const user: PublicUser = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  password: "123456"
};

// Pick 与 Omit 的区别是什么？  -- Pick<T, K> 是从类型 T 中选择指定的属性 K； Omit<T, K> 是从类型 T 中删除指定的属性 K
// PublicUser 和 LoginInfo 各有哪些属性？  -- PublicUser 有 id、name 和 email 属性，LoginInfo 有 email 和 password 属性
// 当前 user 声明能否通过类型检查？  -- 不能，因为 PublicUser 类型不能有 passsword 属性。由于这里直接使用对象字面量赋值，TypeScript 会进行多余属性检查，因此会报错
// 为什么在真实项目中不应该只依赖 Omit 来防止密码泄露？  -- 因为 Omit 只在编译阶段约束 TypeScript 类型，不会在运行时删除数据，也不能阻止敏感字段被保存、返回或打印。

// Omit<User, "password"> 是否会在运行时自动删除对象的 password 字段？
/*
  不会。Omit<User, "password"> 是 TypeScript 提供的内置工具类型，它只会在静态类型层面从 User 类型中排除 password 属性，
  并不会修改运行时的 Javascript 对象。
  1. Omit 属于 Typescript 的类型系统，在编译为 Javascript 后会被擦除，不会生成任何删除对象属性的代码。
  2. TypeScript 采用结构化类型系统。即使一个对象实际包含 password 属性，只要它满足 Omit<User, "password"> 所要求的类型结构，
  通常仍然可以赋值给该类型的变量。
  3. 虽然通过这个变量直接访问 password 会产生类型错误，但该属性在运行时可能依然存在，甚至仍然可以被 JSON.stringify() 序列化。
  4. 如果确实需要运行时删除或排除 password 字段，就需要使用 Javascript 的对象解构、剩余属性语法或者 delete 运算符等方式进行实际的数据处理。
*/

// 3. Required 与 Readonly
interface Config {
  url?: string;
  retry?: number;
}

type FullConfig = Required<Config>;

const config: FullConfig = {
  url: "/api"
};

type State = Readonly<{
  count: number;
  nested: {
    value: number;
  };
}>;

const state: State = {
  count: 1,
  nested: {
    value: 10
  }
};

state.count = 2;
state.nested.value = 20;

// Required<Config> 的作用是什么？  -- 把 Config 中的可选属性变成必需的属性
// config 是否满足类型要求？  -- 不能，因为 config 没有 retry 属性，retyr 是必须属性
// 两次 state 修改分别能否通过类型检查？  -- 第一次不能通过，第二次可以。因为 Readonly 只能将第一层的属性设为只读，nested 内部的对象的 value 并没有被设置为只读
// 为什么 Readonly<T> 不等于深度只读？  -- 因为 Readonly 只是浅层转换，只能将第一层的属性设置为只读，虽然这里 nested 引用不能被替换，但它内部的 value 仍然可以修改
// Readonly<T> 能否在运行时阻止对象被修改？  -- 不能，Readonly<T> 只存在于 TypeScript 的编译时类型检查阶段，编译成 JavaScript 后不会保留这个限制。

// 4. Record 类型
type TaskStatus =
  | "todo"
  | "doing"
  | "done";

const statusLabels: Record<
  TaskStatus,
  string
> = {
  todo: "待办",
  doing: "进行中"
};

// Record<K, V> 有什么作用？ -- 使 K 与 V 形成一一映射的关系  ❌
//                            Record<K, V> 用于创建一个对象类型，要求对象的键必须来自 K，每个键对应的值类型为 V ✅
// 该对象能否通过类型检查？  -- 不能，因为 TaskStatus 包含三个键，但对象中缺少 done 属性
// 如果某个键遗漏了，会怎样？  -- 编译时会报错，提示缺少必要属性
// 相比普通字符串索引签名，使用字面量联合类型作为键有什么优势？  -- 普通字符串索引签名，如 const labels: Record<string, string> = {}，允许任意字符串作为键，无法检查是否遗漏了某个业务状态；
//                                                        而使用字面量联合类型，可以限制键只能是合法的 TaskStatus、能检查是否遗漏某个状态、拼写错误可以在编译阶段发现、
//                                                        新增状态时相关映射对象会提示需要补充，以及让状态类型和显示文本保持同步

// 5. Parameters 与 ReturnType
function formatUser(
  id: number,
  name: string
) {
  return `${id}-${name}`;
}

type Args = Parameters<
  typeof formatUser
>;

type Result = ReturnType<
  typeof formatUser
>;

const args: Args = [1, "Alice"];

const result1: Result = "1-Alice";

const result2: Result = 123;

// Args 和 Result 分别是什么类型？ -- Args 是 [id: number, name: string]，Result 是 string 类型
// 哪个赋值存在类型错误？  -- result2 存在错误，因为 Result 应该是 string 类型
// 为什么需要 typeof formatUser？  -- 因为 formatUser 是普通函数 ❌
//                                  Parameters<T> 和 ReturnType<T> 接受的是“函数类型”，而 formatUser 本身是一个函数值，
//                                  所以需要用 typeof 获取该函数的类型，然后才能从中提取参数类型或返回值类型 ✅ 
// 如果函数未来增加参数，Parameters 有什么维护优势？  -- 可以保持参数名和其类型的对应关系 ❌
//                                                 Parameters 会自动根据函数签名更新，不需要手动修改参数元组类型 ✅

// 6. Exclude、Extract 与 NonNullable
type Status =
  | "todo"
  | "doing"
  | "done"
  | "deleted";

type ActiveStatus = Exclude<
  Status,
  "deleted"
>;

type SelectedStatus = Extract<
  Status,
  "done" | "deleted" | "archived"
>;

type Name = NonNullable<
  string | null | undefined
>;

const a: ActiveStatus = "deleted";
const b: SelectedStatus = "done";
const c: Name = null;

// ActiveStatus、SelectedStatus、Name 各是什么类型？  -- ActiveStatus 类型是 "todo" | "doing" | "done"，
//                                                    SelectedStatus 类型是 "done" | "deleted" | "archived" ❌   SelectedStatus 类型是 "done" | "deleted"，因为 archive 不属于 Status ✅
//                                                    Name 类型是 string
// 哪些赋值会产生类型错误？  -- a 和 c 的赋值会出错
// Exclude 与 Extract 的核心区别是什么？  -- Exclude<T, U>：从 T 中排除能够赋值给 U 的类型；Extract<T, U>：从 T 中提取能够赋值给 U 的类型
// NonNullable 是否会修改运行时数据？  -- 不会。NonNullable<T> 只在 TypeScript 编译阶段从类型中排除 null 和 undefined，不会修改运行时的实际数据。

export {}
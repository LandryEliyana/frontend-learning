// 1. keyof 与对象属性访问
interface User {
  id: number;
  name: string;
  active: boolean;
}

function getProperty<
  T,
  K extends keyof T
>(
  obj: T,
  key: K
): T[K] {
  return obj[key];
}

const user: User = {
  id: 1,
  name: "Alice",
  active: true
};

const name = getProperty(user, "name");

const age = getProperty(user, "age");

// keyof User 表示什么？  -- 表示 User 接口的键 ❌
//                         表示 User 所有键组成的联合类型："id" | "name" | "active" ✅
// K extends keyof T 起到什么作用？  -- 约束泛型参数 K，K 必须是 T 的合法属性名
// T[K] 表示什么？  -- 表示 T 对象中 K 属性的值 ❌
//                   表示对象类型 T 中键 K 对应的属性值类型，也叫索引访问类型 ✅
// 哪个调用不能通过类型检查？  -- getProperty(user, "age") 不可以通过，因为 user 中没有 age 属性 ❌
//                           getProperty(user, "age") 不可以通过，因为 age 不属于 keyof user ✅
// name 的静态类型是什么？  -- name 是 string 类型，因为返回的是 user["name"]

// 为什么不能简单地把 key 参数声明为 string？
/* 
  不能简单把 key 参数声明为 string，因为 string 表示任意字符串，但一个对象通常指具有有限的合法属性名。
  1. 如果将 key 声明为 string，TypeScript 无法保证传入的字符串一定是对象中的合法属性键。因此，
  直接通过 obj[key] 访问属性时，在严格类型检查下可能产生类型错误。
  2. 可以使用 keyof T 获取对象类型 T 的合法属性键类型，从而限制调用者只能传入符合对象类型定义的属性名。
  3. 进一步使用 K extends keyof T，不仅能够约束属性名，还能够通过索引访问类型 T[K] 建立属性名与属性值类型之间的对应关系
  从而精确推断返回值类型。
  4. JavaScript 的属性键不仅可以使用字符串，还涉及数字和 Symbol，因此 string 也不能完整表达所有对象的合法键类型。
  因此，使用 K extends keyof T 而不是 string，能够同时保证属性访问的类型安全性，并保留属性键与属性值之间的类型关系。
*/

// 2. keyof 与索引签名
type Dictionary = {
  [key: string]: number;
};

type Key = keyof Dictionary;

const key1: Key = "score";
const key2: Key = 123;
const key3: Key = Symbol("id");

// Key 的实际类型是什么？  -- Key 的实际类型是 string ❌
//                         Key 的实际类型是 string | number ✅   
//                         因为 Javascript 只有字符串键和 Symbol 键，数字键会被自动转换为字符串，所以 Typescript 会把 Key 的类型由 string 扩展到 string | number
// 三个赋值分别能否通过类型检查？  -- key3 不能通过类型检查，因为它是 symbol 类型，不属于 string | number
// 为什么字符串索引签名会影响 keyof 的结果？  -- 因为它表示对象可以使用任意字符串作为键访问；同时 JavaScript 对象也允许用数字形式访问字符串属性，
//                                         所以 number 也会包含在 keyof 中
// 如果使用 Record<string, number>，在常见情况下会有什么不同？  -- 在常见情况下结果基本相同 keyof Record<string, number> 也是 string | number

// 3. 索引访问类型
type Task = {
  id: number;
  title: string;
  tags: string[];
};

type Title = Task["title"];

type Tag = Task["tags"][number];

const title: Title = "Learn TS";
const tag1: Tag = "frontend";
const tag2: Tag = 123;

// Title 是什么类型？  -- Title 是 string 类型
// Tag 是什么类型？   -- Tag 是 string | undefined ❌
//                     Tag 是 string 类型，因为 Task["tags"] 就已经取到 string[] 了，所以再使用 number 索引访问得到的就是 string ✅
// Task["tags"][number] 表示什么？  -- 表示先取得 Task 的 tags 属性类型 string[]，再使用 number 索引访问数组元素的类型
// 哪个赋值存在类型错误？  -- tag2 存在错误，tag2 应该是 string | undefined 类型 ❌
//                        tag2 存在错误，tag2 应该是 string 类型，但它是 number ✅ 

// 如果 API 返回 User[]，如何提取数组元素对应的 User 类型？
/*
  如果 API 返回的是 User[]，我可以通过 TypeScript 的索引访问类型，使用 [number] 提取数组元素的类型。
  例如，定义 type userItem = User[][number]，就可以得到数组元素对应的 User 类型。
  如果拿到的是一个数组变量，可以先通过 typeof 获取该变量的静态类型，再通过 [number] 提取元素类型。
  如果拿到的是一个异步 API 请求函数，可以先通过 ReturnType 获取函数的返回值类型，再通过 Awaited 解包 Promise，
  最后通过 [number] 提取数组元素类型。
*/

// 4. keyof 联合类型
type A = {
  id: number;
  name: string;
};

type B = {
  id: number;
  age: number;
};

type Keys = keyof (A | B); // A 和 B 并集的键
// 一个 A | B 类型的值，编译器无法确定它究竟属于 A 还是 B，只知道它“至少是其中之一”。
// 因此，只有两边都存在的键，访问时才是类型安全的。所以 keyof (A | B) 其实是 A 和 B 公有的键

const key11: Keys = "id";
const key22: Keys = "name";
const key33: Keys = "age";

// Keys 是什么类型？  -- Keys 是 "id" | "name" | "age" ❌
//                     Keys 是 A 和 B 共有的键，所以是 "id" ✅
// 哪些赋值能通过类型检查？  -- key11 能通过
// 为什么 keyof (A | B) 不一定等于 keyof A | keyof B？  -- keyof (A | B) 表示的是 A 和 B 都有的键，所以它更接近 keyof A & keyof B
// 如果一个函数接收 A | B，为什么只能无条件访问两种对象都具有的属性？  -- 如果无条件访问非公共属性的话，由于并不确定传入的值是否具有这个属性，所以就会报错

export {}
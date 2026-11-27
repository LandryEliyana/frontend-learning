// 1. 联合类型与交叉类型
type A = {
  id: number;
};

type B = {
  name: string;
};

type C = A & B;

const user: C = {
  id: 1,
  name: "Alice"
};

console.log(user.id, user.name);

// 能否通过类型检查？输出什么？  -- 能通过。输出 1 Alice
// A & B 表示什么？  -- 表示类型 A 与类型 B 的联合，这个联合类型中既有 A 的属性，也有 B 的属性  ❌
//                    表示交叉类型，即一个值必须同时满足 A 和 B 的要求，因此 C 必须同时具有 id 和 name 属性  ✅
// A | B 与 A & B 有什么本质区别？ -- A | B 是联合类型，值只需符合 A 和 B 中至少一个；A & B 是交叉类型，值必须同时符合 A 和 B。
// 如果两个对象类型有同名属性，但属性类型互不兼容，交叉类型可能出现什么问题？   -- 如果同名属性类型不兼容，该属性可能被推导为 never，
//                                                                    导致这个交叉类型难以或无法创建有效值

// 2. 联合类型的属性访问
type Admin = {
  role: "admin";
  permissions: string[];
};

type Guest = {
  role: "guest";
};

function getPermissions(user: Admin | Guest) {
  return user.permissions;
}

// 是否能通过类型检查？   -- 不能
// TypeScript 为什么不能直接允许访问 permissions？  -- 因为如果 user 是 Guest 类型，它就没有 permissions 属性 ❌
//                                                 TypeScript 只允许访问联合类型中所有成员都共有的属性，permission 不是 Admin 和 Guest 共有的。
// 如何利用 role 安全地缩小类型范围？   -- 先判断 user 的 role 属性的值是 "admin" 还是 "guest"
// 如果在运行时强行进行类型断言，可能发生什么？  -- 如果强行把 Guest 当作 Admin，Typescript 不会验证运行时数据。访问不存在的 permission 可能得到 undefined。

// 3. 索引签名
interface ScoreMap {
  [subject: string]: number;
  total: number;
}

const scores: ScoreMap = {
  math: 90,
  english: "95",
  total: 185
};

// 哪个属性违反了类型约束？   -- english 属性违反了类型约束，因为索引签名要求所有字符串键的对应的值都是 number。
// 索引签名 [subject: string]: number 的含义是什么？   -- 这是字符串索引签名，表示对象可以有任意字符串键，而且这些键对应的值必须都是数字，
//                                                    显式声明的属性也必须符合这个值类型。
// 如果有些字段确实需要保存字符串，应该怎样重新设计类型？   -- 把索引签名的值类型改为联合类型，[subject: string]: number | string，
//                                                    如果不同字段需要严格区分类型，可以把固定字段和动态字段拆开，subjects: Record<string, number | string>
// 在实际项目中，什么时候使用 Record 或 Map 可能更合适？   -- Record<string, number> 适合用普通对象表示一组键和值类型固定的映射；
//                                                     Map<K, V> 适合需要频繁增删条目、使用非字符串键，或需要 size、迭代等映射操作的场景。

// 4. typeof 类型收窄与 null
function getName(
  value: string | { name: string } | null
) {
  if (typeof value === "object") {
    return value.name;
  }

  return value;
}

// 能否通过类型检查？  -- 不能通过，因为 Javascript 中 type null 也是 object，所以进入分支的也可能是 null
// 为什么单纯使用 typeof value === "object" 还不够？  -- 因为 value 如果是对象的话它必须具有 name 属性 ❌
//                                                   typeof value === "object" 只能判断值属于对象类，不能区分普通对象、数组和 null
// 如何修改，使函数正确处理 null？  -- 可以先通过 if 判断排除 null
// 如果 value 是一个数组，typeof 会返回什么？ -- 会返回 object。 

// 5. in 操作符收窄
type Cat = {
  meow(): string;
};

type Dog = {
  bark(): string;
};

function getVoice(animal: Cat | Dog) {
  if ("meow" in animal) {
    return animal.meow();
  }

  return animal.bark();
}

console.log(
  getVoice({
    meow: () => "Meow"
  })
);

// 能否通过类型检查？输出什么？   -- 能通过，输出 Meow
// TypeScript 在 if 分支中如何理解 animal 的类型？   -- TypeScript 根据 "meow" in animal 将 animal 缩小为 Cat
//                                                  因此可以调用 animal.meow()。在 else 分支中，它是 Dog。
// in 操作符在运行时检查的是什么？   -- in 在运行时检查对象自身或其原型链上是否存在指定属性。
//                                 这里检查 animal 对象中是否有 meow 这个属性或方法
// 如果两个联合类型成员都有同名可选属性，使用 in 是否一定能缩小到唯一类型？  -- 不能。如果两个成员都声明了同名可选属性，in 判断为真时，类型仍可能是两者的联合
//                                                                   因为两种类型都可能拥有该属性
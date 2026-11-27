// 1. strictNullChecks
function getUpperName(name: string | null) {
  return name.toUpperCase();
}

console.log(getUpperName(null));

// 是否能通过类型检查？    -- 不能。null 没有 toUpperCase() 方法
// strictNullChecks 的作用是什么？  -- strictNullChecks 的作用是让 null 和 undefined 成为需要显示处理的类型，
//                                  避免被当作普通值随意使用，从而提前发现空置导致的运行时错误
// 如果希望 null 对应一个默认值，至少给出两种安全修改方式。  -- 一是使用空值合并，如：return (name ?? "匿名").toUpperCase()，而是可以先判断 name 是不是 null，是的话就返回一个默认值

// 2. 可选链与空值合并
interface User {
  name: string;
  profile?: {
    city?: string;
  };
}

const user: User = {
  name: "Alice"
};

console.log(user.profile?.city ?? "Unknown");

// 是否能够通过类型检查？  -- 能
// 输出结果是什么？   -- Unkown
// profile?、?.、?? 的作用分别是什么？  -- profile? 表示 profile 是可选属性，可能不存在；
//                                     ? 是可选链，对象为 null 或 undefined 时停止访问并返回 undefined，不会报错
//                                     ?? 是空值合并运算符，左侧是 null 或 undefined 时就返回右侧的值
// 如果去掉可选链，可能产生什么类型错误？  -- 如果去掉可选链，在严格空值检查时会因 user.profile 不存在而报错

// 3. readonly 与可选属性
interface User1 {
  readonly id: number;
  name?: string;
}

const user1: User1 = {
  id: 1
};

user1.id = 2;

console.log(user1.name?.length ?? 0);

// 哪一行不能通过类型检查？  -- user.id = 2 会报错，因为 id 属性已经被 readonly 修饰，不能重新赋值
// readonly 是编译时约束还是运行时冻结？  -- 编译时约束，不会自动在运行时冻结对象
// name?: string 表示什么？  -- 表示 name 是可选属性，如果存在的话，必须是 string 类型
// readonly 能否保证嵌套对象在运行时绝对不可变？  -- 不能，readonly 修饰的嵌套对象可能更改指向 ❌
//                                          不能，readonly 只让 TypeScript 在编译时检查并阻止某些修改；编译后的 Javascript 不保留这个限制

// 4. type 与 interface
interface Account {
  id: number;
}

interface Account {
  username: string;
}

const account: Account = {
  id: 1
};

// 两个同名的 interface 声明如何处理？   -- 两个同名的 interface 会发生声明合并
// account 是否符合最终类型要求？  -- 不符合，因为它缺少了 username 属性
// 如果将两个 interface 都改为同名 type，会有什么变化？  -- type 不支持同名声明合并，会报“标识符重复”错误

// type 和 interface 在真实 Vue / React 项目中应该如何选择？
/*
  在真实的 Vue 和 React 项目中，type 和 interface 并不是相互替代的关系，我会根据类型的用途和扩展需求进行选择。
  1. 两者都可以描述对象结构，都支持泛型，也都能够实现类型的复用和扩展。对于普通对象类型，两者大多数情况下可以互换。
  2. interface 更适合描述对象结构和接口契约，例如组件 Props、后端响应对象、业务实体以及需要被其他模块扩展的公共接口。
  它支持 extends 继承和声明合并。
  3. type 的表达能力更加灵活，除了对象类型，还可以定义联合类型、交叉类型、条件类型和映射类型，因此更适合描述业务状态、
  复杂类型组合以及工具类型。
  4. interface 支持同名声明合并，而 type 不支持。如果涉及第三方库的类型扩展或者模块增强，通常使用 interface。
*/

// 5. 元组与数组
const user2: [number, string] = [
  1,
  "Alice"
];

console.log(user2[1].toUpperCase());

user2[0] = "2";

// 元组与普通 (number | string)[] 有什么区别？   -- 元组每一个位置的元素类型是确定的，元组的长度也是确定的。
//                                              (number | string)[] 中的每一个元素可以是是 number 或 string，而且不限制元组长度
// console.log() 对应的表达式能否通过类型检查？其预期值是什么？  -- 能通过，预期值是 ALICE
// 哪个赋值会产生类型错误？  -- user2[0] = 2 会产生类型错误，因为元组 user2 的第一个位置的元素只能是 number 类型
// 元组能否用于表示固定格式的函数返回值？  -- 可以
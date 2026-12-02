// 1. 泛型函数的类型推断
function identity<T>(value: T): T {
  return value;
}

const a = identity(123);
const b = identity("hello");

console.log(a.toFixed(2));
console.log(b.toUpperCase());

a.toUpperCase();

// a 和 b 分别被推断为什么类型？  -- Typescript 根据参数 123，将 a 推断为 number 类型；同理，b 被推断为 string 类型 
// 哪些代码可以通过类型检查？  -- 除了 a.toUpperCase() 都可以通过
// 为什么泛型可以保留输入值与返回值的类型关系？  -- 因为泛型参数 T 同时出现在参数类型和返回值类型中，这表示传入什么类型的值就返回什么类型的值
// 如果使用 any 替代 T，类型检查效果会有什么变化？  -- 使用 any 后，a 和 b 都会被视为 any 类型，any 会关闭大部分类型检查，因此即使 a 是数字
//                                              并调用 toUpperCase() 也不会在编译阶段报错，直到运行时才出错

// 为什么说泛型不是简单地把类型替换成 any？
/*
  泛型不是简单地把类型替换成 any，因为两者虽然都能让代码适用于多种类型，但在类型安全性和类型关系的保留方面存在本质区别。
  1. any 会绕过相关的类型检查，使编译器无法有效约束该值的操作，也容易导致类型信息丢失。
  2. 泛型是将类型参数化，在定义函数、接口或类时不育预先确定类型，而是在使用时显式传入类型参数或者类型推断来确定类型。
  3. 泛型能够保留输入、输出以及多个参数之间的关系。例如，一个泛型函数接收 T 类型参数并返回 T 类型的结果，
  编译器就能够根据输入推断输出类型，而 any 无法提供这种保证。
  4. 泛型还可以通过 extends、keyof 等方式进行类型约束，在实现代码复用的同时限制合法的类型和操作。
  因此，any 是通过放弃类型检查来获得灵活性，而泛型是通过类型参数化，在保留类型安全的前提下实现灵活性和代码复用。
*/

// 2. 泛型约束 extends
function getId<T extends { id: number }>(
  value: T
): number {
  return value.id;
}

const a1 = getId({
  id: 1,
  name: "Alice"
});

const b1 = getId({
  name: "Bob"
});

// 哪个调用可以通过类型检查？  -- a1 可以通过，而 b1 的调用中传入的参数没有 id 属性，所以 b1 无法通过检查
// T extends { id: number } 表示什么？  -- 表示泛型类型参数 T 必须满足 {id: number} 这个约束，
//                                       也就是说传入的值至少要具有 id: number 这个属性
// 为什么类型参数 T 仍然可以包含其他属性？  -- 因为这个约束只要求 T 至少包含 id: number，并没有限制它只能包含这一个属性
// 如果传入 id: "1"，结果会怎样？   -- 不符合 id 必须是 number 类型的要求，也会报错

// TypeScript 中的 extends 在泛型约束和类继承中，含义是否完全相同？
/*
  TypeScript 中的 extends 在泛型约束和类继承中的含义并不完全相同。
  1. 在泛型约束中， T extends U 中 extends 表示类型参数 T 必须满足 U 的类型约束。它主要用于限制泛型参数的取值范围，
  并保证泛型内部能够安全地访问相关属性和方法。
  2. Typescript 采用结构化类型系统，因此满足泛型约束并不意味着必须存在真实的类继承关系。只要一个类型具有约束类型所要求的结构，
  通常就可以满足该约束。
  3. 在类继承中，例如 class B extends A，extends 表示 B 继承 A，涉及父类属性、方法、原型链以及 super 等机制。
  4. 泛型约束仅存在于 TypeScript 的静态类型系统中，编译为 JavaScript 后会被擦除；而类继承不仅涉及静态类型检查，
  还具有实际的运行时行为。
*/

// 3. 泛型数组函数
function first<T>(
  items: T[]
): T | undefined {
  return items[0];
}

const a2 = first([1, 2, 3]);
const b2 = first(["Vue", "React"]);

console.log(a2?.toFixed(1));
console.log(b2?.toUpperCase());

// a2、b2 的静态类型分别是什么？  -- a2 是 number 类型，b2 是 string 类型  ❌
//                               a2 是 number | undefined，b2 是 string | undefined  ✅
// 代码是否通过类型检查？  -- 能通过
// 两次输出是什么？  -- 第一次是 1.0，第二次是 VUE
// 为什么返回类型使用 T | undefined，而不是直接使用 T  -- 因为如果传入的数组为空的话，那么返回的类型就是 undefined，直接使用 T 的话会不准确

// 4. 泛型默认参数
interface ApiResponse<T = string> {
  code: number;
  data: T;
}

const response1: ApiResponse = {
  code: 0,
  data: "success"
};

const response2: ApiResponse<number> = {
  code: 0,
  data: 123
};

const response3: ApiResponse = {
  code: 0,
  data: 123
};

// ApiResponse<T = string> 的作用是什么？  -- 它定义了一个带泛型参数的接口，并将 string 设置为泛型参数 T 的默认类型
// 哪些对象声明符合类型要求？  -- response1 和 response2 符合类型要求
// 如果希望 data 是用户列表，应该如何声明类型？  -- 可以声明为 ApiResponse<User[]>，User 是自定义的接口类型，如：
/*
  interface User {
    id: number;
    name: string;
  }
*/ 
// 泛型默认参数与函数参数默认值有什么区别？  -- 泛型默认参数是 TypeScript 的类型层面概念，当没有指定 T 时，Typescript 默认将 T 推断或设置为 string，它只影响类型检查；
//                                       函数参数默认值是 Javascript 的运行时概念，没有显式指定时，运行时会使用此默认值

// 5. 泛型函数与类型关系
function pair<T>(a: T, b: T): T[] {
  return [a, b];
}

const result1 = pair(1, 2);

const result2 = pair<number | string>(
  1,
  "hello"
);

const result3 = pair(1, "hello");

// 哪些调用可以通过类型检查？  -- result1 和 result2 可以通过
// result1 和 result2 分别是什么类型？  -- result1 是 number 类型，result2 是 number | string 这种联合类型
// 第三个调用为什么可能出现类型推断问题？  -- 因为第一个参数是字面量 1 类型，而第二个参数是字面量 hello 类型，而 pair 函数要求两个参数的类型要一致 ❌
//                                     函数中两个参数都使用同一个类型参数 T，这意味着两参数要共享同一个类型，当调用 pair(1, "hello") 时，Typescript 可能根据第一个参数将 T 推断为 number，
//                                     从而导致第二个参数类型不匹配
// 如果确实需要支持两种不同的输入类型，有哪些设计方案？  -- 显式指定联合类型，如 const result = pair<number | string>(1, "hello")；
//                                                 或者使用两个泛型参数 functiom pair2<T, U>(a: T, b: U): [T, U] {return [a, b]}

// 一个泛型参数是否意味着所有使用它的函数参数都必须具有完全相同的运行时类型？
/*
  不一定，多个函数参数使用同一个泛型参数 T，意味着这些参数需要满足同一个静态类型约束，但并不意味着它们必须具有完全相同的运行时类型。
  1. 在调用泛型函数时，TypeScript 会根据传入的参数推断类型参数，或者由调用者显式指定类型参数。
  2. 只要多个实参都可以赋值给最终确定的 T 类型，就可以通过类型检查。因此，T 可以是联合类型、公共对象类型或者其他能够兼容多个实参的类型。
  3. Typescript 采用其结构化类型系统，即使两个对象拥有不同的构造函数或者不同的额外属性，只要它们满足相应的类型结构，
  就可能满足同一个泛型类型。
  4. 泛型类型属于静态类型系统，在编译为 Javascript 后会被擦除，因此不会自动检查多个参数在运行时是否具有相同的类型。
  同一个泛型参数强调的是静态类型上的一致性和兼容性，而不是运行时类型必须完全相同。
*/

export {}
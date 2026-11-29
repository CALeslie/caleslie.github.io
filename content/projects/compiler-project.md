---
title: "Custom Compiler Project"
date: 2026-04-22T00:00:00+08:00
draft: false
github_link: "https://github.com/CALeslie/compiler-project"
badges:
  - C# - .NET
  - x86-64 Assembly
  - LLVM Toolchain
  - Compiler Design
imagelink:
  enable: true
  link: /projects/compiler-project
image: /images/compiler-design.png
description: ""
summary: "Compiler for a small statically typed language that produces native x86-64 Windows executables. Click 'Read more' to learn about how it works!"
toc: 
---

{{<image width=100% maxwidth=100% src="/images/compiler-design.png">}}

## Overview

I built this compiler for my compiler design course. It takes a small statically typed language I designed and turns it into native x86-64 Windows executables. Source code goes through lexing, parsing, type checking and control-flow analysis, then out comes assembly, which LLVM assembles and links into a `.exe`.

```
func fib(n: int): int {
    if n < 2 {
        return n
    }
    return fib(n - 1) + fib(n - 2)
}

func main(): int {
    return fib(10)      // the program's exit code: 55
}
```

## The Language

The language has 64-bit `int` and `float` types plus `bool`, global and local variables with block scoping and shadowing, and functions with typed parameters and return values. For control flow it has `if` / `else if` / `else`, `while` and `repeat ... until` loops, and `break` / `continue`. It also supports the full set of arithmetic, bitwise, comparison and short-circuiting logical operators. `main`'s return value becomes the program's exit code, which made it easy to test programs from the outside.

## How It Works

```
source → Tokenizer → Parser → Semantic passes → Code generator → clang + lld-link → .exe
```

### Tokenizer & Parser

The tokenizer is a longest-match lexer driven by a table of regular expressions, with peek and rewind stacks that give the parser unlimited lookahead. Statements are parsed with recursive descent. Expressions use an operator-precedence (shunting-yard) parser built on a two-state automaton, where a table drives each operator's precedence, associativity and arity. The same table is how the parser tells a prefix `-` apart from a binary `-`.

### Semantic Analysis

After parsing, a series of passes walk the syntax tree to catch errors before any code is generated:

- resolving forward references to globals and functions
- inferring and checking types, including the count and types of function arguments
- checking that return values match the function's declared type
- building a **control-flow graph** to find non-void functions that can reach their end without returning

That last check catches bugs like this one at compile time:

```
func f(n: int): int {
    if n > 0 {
        return 1
    }
}
```
```
Compile Error: Function 'f' can reach its end without returning a value
```

### Code Generation

The code generator writes AT&T-syntax x86-64 assembly. Every operand lives in its own 16-byte stack slot, and each function reserves only as many temporary slots as its largest expression needs. Floating-point math uses SSE2 instructions, and function arguments are passed on the stack. Here's the start of the generated code for `fib`:

```asm
/*  **************  fib ************ */
lbl0:
/* function prologue */
pushq %rbp
movq %rsp, %rbp
/* Allocate space for 7 temporaries */
subq $112, %rsp
movabsq $2, %rax
movq %rax, -32(%rbp)
...
cmpq %rcx, %rdx
setl %al
```

### Toolchain

Rather than writing my own assembler and linker, the compiler drives LLVM: it builds a `kernel32` import library, assembles with `clang` and links with `lld-link`, producing a standalone executable that exits through `ExitProcess`.

## Testing

I wrote a Python test harness that builds the compiler and runs a suite of **205 tests** in parallel. Each test file covers one area of the language and declares the outcome it expects: an exit code, a specific compile error, a hang (checked with a timeout) or a hardware crash such as dividing by zero.

```
PASS  variables.src::err_redeclared
PASS  variables.src::err_undeclared
PASS  variables.src::err_use_of_local_from_other_function

205/205 tests passed (81/81 programs)
```

The tests cover every comparison operator on positive and negative ints and floats, short-circuiting past a division by zero, operator precedence, shifts past 64 bits, scoping and shadowing, recursion, argument order up to ten parameters, control-flow analysis of loops with constant conditions, lexer edge cases like CRLF line endings, and every compile error the compiler can report.

# Core Quality

Status: **Public runtime and packed-consumer coverage**

This page owns conformance evidence for `@luscious-garden/protea-core`. The
[API guide](api/index.md) lists the public exports. The [Core guide](index.md) maps each feature
to its behaviour and contracts. The [workspace tooling](../../tooling/workspace/index.md) owns
the output producer and its filesystem checks.

## Checks

| Evidence | Guarantees exercised | Behaviour authority |
| --- | --- | --- |
| [Construction runtime](../../../../tests/runtime/component-construction.test.mjs) | Static identity validation and protection, direct concrete instances, structural construction across Core copies, independent lifetimes, prototype and instance validation, detached disposal and cleanup on construction failure. | [Component runtime](component/runtime/index.md). |
| [Scope runtime](../../../../tests/runtime/component-scope.test.mjs) | Cleanup registration, protected descriptors and detached operations, terminal ordering, repeated and reentrant disposal, ownership, borrowed lifetimes and failures. | [Lifetime](lifetime/index.md). |
| [Type and distribution checks](../../../../tests/distribution/core-package.test.mjs) | Standalone Core installation, archive inclusion, exact runtime exports, private subpaths, and portable declaration consumption under NodeNext and Bundler. | [API](api/index.md) and [package boundary](index.md#boundary). |

The runtime and distribution suites build fresh local archives, install them offline in isolated
consumers and load the public package root. Each suite owns its build prerequisites and temporary
directory. The root [tooling commands](../../tooling/index.md#installation-and-commands) run these
checks separately from build-output ownership tests.

## Consumer conformance

The [construction fixture](../../../../tests/distribution/component-consumer.test.ts) checks
explicit required, optional and void options, concrete and generic constructor inference, base
and structural component authoring, readonly context and instance contracts, and invalid inputs.
The standalone archive consumer checks runtime exports, the absence of runtime dependencies
and rejection of private subpaths. It also emits declarations for custom component classes and
their instances, including specialised generic creation, and compiles downstream consumers of
those declarations in both module resolutions.

The [Components quality guide](../components/quality.md) owns family and capability evidence.

An expected error in a type fixture records a compiler diagnostic. Review its cause independently.
Structural assignment alone cannot verify synchrony or cleanup behaviour.

[Core Quality Baseline](quality-baseline.md) owns the representative performance workloads,
distribution measurements and comparison limits.

## Support and evidence

The qualification targets are Node 24.22.2, TypeScript 5.9.3 and the Ubuntu and Windows jobs
documented by [repository automation](../../tooling/automation/index.md#continuous-integration).
Hosted evidence belongs to the revision the jobs checked. Contributor pins define the check
environment. The package's portable [ES2022 ESM boundary](index.md#boundary) remains its
separate runtime contract.

Broader runtime and bundler support, browser behaviour, hydration, SSR, accessibility, framework
compatibility and publication need evidence at their respective integration or release boundary.

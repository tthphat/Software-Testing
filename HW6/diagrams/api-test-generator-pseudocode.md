# Thiết Kế AI-Driven API Test Generator — Pseudocode (G9.5 Create)

**Tác giả:** TRƯƠNG THÀNH PHÁT — **MSSV:** `23120319`
**Sơ đồ kiến trúc tự vẽ:** [`api-test-generator.png`](api-test-generator.png)

---

## Pseudocode Tổng Thể (5-Stage Hybrid Pipeline)

```text
ALGORITHM Generate_And_Audit_API_Tests(api_spec_path, target_feature_id, student_id)
INPUT:
    api_spec_path      : Đường dẫn tới đặc tả API (eshop-sut/api_specification.md)
    target_feature_id  : Mã chức năng mục tiêu (FR-01 | FR-08 | FR-12)
    student_id         : MSSV bắt buộc gắn vào header X-Student-Id ("23120319")
OUTPUT:
    excel_file         : Bảng Test Cases (.xlsx) kèm trạng thái Audit
    postman_collection : Bộ sưu tập Postman (.json) + Env (.json) tích hợp X-Student-Id
    newman_report      : Báo cáo thực thi HTML trên localhost:3000 & Bug Reports / GitHub Issues
    cicd_report        : Báo cáo & Logs chạy GitHub Actions CI/CD (2 commits: PASS / FAIL)

BEGIN
    // === STAGE 1: SPEC PARSING ===
    raw_spec <- READ_FILE(api_spec_path)
    endpoints <- PARSE_ENDPOINTS(raw_spec, target_feature_id)
    // Trích xuất: method, path, body_schema, auth_required, roles, state_rules, security_rules

    raw_test_cases <- EMPTY_LIST

    // === STAGE 2: 4-DIMENSION DISCIPLINED AI GENERATION (No single generic prompt) ===
    FOR EACH ep IN endpoints DO
        // Nhánh 1: Domain Partitioning (EP & BVA cho từng trường)
        tc_domain <- LLM_GENERATE(
            prompt_template = "DOMAIN_PARTITIONING",
            context         = ep.body_schema,
            rules           = ["valid", "empty/null", "format_invalid", "min_max_boundary"]
        )

        // Nhánh 2: State Transitions (FR-10 Order State Machine & Cancel Rules)
        IF ep.has_state_machine THEN
            tc_state <- LLM_GENERATE(
                prompt_template = "STATE_TRANSITION",
                context         = ep.state_rules, // pending -> confirmed -> shipping -> delivered / canceled
                rules           = ["valid_transitions", "illegal_jumps", "cancel_after_shipping"]
            )
        ELSE
            tc_state <- EMPTY_LIST
        END IF

        // Nhánh 3: Security Testing (SEC-01..SEC-07)
        tc_security <- LLM_GENERATE(
            prompt_template = "SECURITY_MATRIX",
            context         = {ep, roles: ["guest", "user", "admin"]},
            rules           = ["SQL_Injection", "IDOR", "Role_Escalation", "Price_Tampering"]
        )

        // Nhánh 4: Schema Validation (Response shape, keys, types, status codes)
        tc_schema <- LLM_GENERATE(
            prompt_template = "SCHEMA_VALIDATION",
            context         = ep.response_schema
        )

        APPEND(raw_test_cases, tc_domain + tc_state + tc_security + tc_schema)
    END FOR

    // === STAGE 3: RULE-BASED VALIDATOR & DEDUPLICATOR ===
    normalized_cases <- DEDUPLICATE(raw_test_cases, key = [method, path, payload, expected_status])
    FOR EACH tc IN normalized_cases DO
        ASSERT HAS_REQUIRED_FIELDS(tc, ["tc_id", "category", "method", "url", "expected_status", "assertions"])
        INJECT_HEADER(tc, "X-Student-Id", student_id)
    END FOR
    RUN_QUALITY_GATE("validate_api_suite.mjs", normalized_cases)

    // === STAGE 4: HUMAN-IN-THE-LOOP AUDIT & EXTENSION ===
    // Stage 4a: Human Audit (Đối chiếu với api_specification.md)
    audited_cases <- EMPTY_LIST
    FOR EACH tc IN normalized_cases DO
        verdict <- HUMAN_REVIEW(tc, actual_spec = raw_spec) // VALID | INVALID | INCOMPLETE
        IF verdict == "INVALID" OR verdict == "INCOMPLETE" THEN
            tc <- HUMAN_FIX_AND_REFINE(tc)
        END IF
        tc.audit_label <- verdict
        APPEND(audited_cases, tc)
    END FOR

    // Stage 4b: Human Extend (>= 5 TCs bổ sung Security & State Transitions AI sót)
    manual_cases <- HUMAN_EXTEND_CASES(endpoints, min_count = 5)
    final_cases  <- audited_cases + manual_cases

    // === STAGE 5: EXPORT & EXECUTION ===
    excel_file         <- EXPORT_TO_EXCEL(final_cases)
    postman_collection <- BUILD_POSTMAN_COLLECTION(final_cases, pre_request_student_id = student_id)

    // Nhánh thực thi 1: Local Newman CLI
    newman_report, bug_issues <- RUN_NEWMAN_LOCAL(postman_collection, base_url = "http://localhost:3000")

    // Nhánh thực thi 2: CI/CD GitHub Actions + Newman (2 commits: PASS / FAIL)
    cicd_report <- RUN_CICD_GITHUB_ACTIONS(postman_collection, commits = ["ALL_PASS", "ONE_FAIL"])

    RETURN { excel_file, postman_collection, newman_report, bug_issues, cicd_report }
END
```

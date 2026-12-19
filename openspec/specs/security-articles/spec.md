# Security Article Metadata & Responsible Disclosure Specification

## Purpose
Provide structured cybersecurity metadata and responsible disclosure guardrails for security research articles.

## Requirements

### Requirement: Optional Structured Security Metadata
Security articles SHALL support optional structured fields: CVE identifier, CVSS score and version, affected product and versions, vulnerability classification, severity, research status, disclosure status, remediation, references, testing environment, and responsible disclosure notes.

#### Scenario: Rendering security advisory box
- **WHEN** a published security article includes CVE/CVSS/remediation metadata
- **THEN** the article detail page renders a structured, accessible security advisory summary

### Requirement: Defensive-Only Editorial Guardrails
The platform SHALL NOT invent CVE information or vulnerability findings, SHALL NOT serve as an exploit distribution platform, and SHALL display clear lab-only and authorization warnings when relevant.

#### Scenario: Lab-only authorization notice
- **WHEN** a security article documents testing techniques or lab experiments
- **THEN** it displays an explicit authorized-testing and defensive-education notice prioritizing remediation


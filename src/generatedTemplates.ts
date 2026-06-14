export interface GeneratorTemplate {
  title: string;
  type: 'log' | 'code' | 'config' | 'policy';
  source: string;
  integrity: 'SECURE' | 'VULNERABLE';
  severity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  payload: string;
}

export const CLEAN_TEMPLATES: GeneratorTemplate[] = [
  {
    title: 'Nginx Access Gateway Keepalive Log',
    type: 'log',
    source: 'nginx-ingress-pod-3b',
    integrity: 'SECURE',
    severity: 'NONE',
    payload: '2026-06-13 17:10:04 org.nginx.ingress [ip=10.240.2.22] - - GET /api/v1/health HTTP/1.1 200 45 response_time_ms=2 user_agent=Google-HTTP-Client/1.42.0'
  },
  {
    title: 'PostgreSQL Parameterized Query Controller',
    type: 'code',
    source: 'transaction-api-service',
    integrity: 'SECURE',
    severity: 'NONE',
    payload: `import { Request, Response } from 'express';
import { Pool } from 'pg';

const pool = new Pool();

export async function getTransactionDetails(req: Request, res: Response) {
  const transactionId = req.query.id;
  
  // SECURE: Parameterized Query avoids SQL Injection vulnerabilities entirely
  const safeQuery = 'SELECT id, amount, status, created_at FROM transactions WHERE id = $1';
  
  try {
    const dbResult = await pool.query(safeQuery, [transactionId]);
    if (dbResult.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction record not found' });
    }
    return res.json(dbResult.rows[0]);
  } catch (error: any) {
    return res.status(500).json({ error: 'Internal system fault occurred during read' });
  }
}`
  },
  {
    title: 'Least-Privilege Kubernetes Pod Deployment',
    type: 'config',
    source: 'payment-processor-cluster',
    integrity: 'SECURE',
    severity: 'NONE',
    payload: `# Kubernetes deployment configuration matching CIS benchmark
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-processing-worker
spec:
  replicas: 2
  template:
    spec:
      containers:
      - name: worker
        image: sentinel-payment-worker:v1.9.4
        securityContext:
          runAsNonRoot: true
          runAsUser: 10001
          allowPrivilegeEscalation: false
          readOnlyRootFilesystem: true
          capabilities:
            drop:
            - ALL`
  },
  {
    title: 'CIS Compliant Strong Password Configuration Policy',
    type: 'policy',
    source: 'identity-compliance-validator',
    integrity: 'SECURE',
    severity: 'NONE',
    payload: `{
  "policyName": "Global-CIS-Access-Control-Baseline-v2",
  "rules": {
    "passwordMinLength": 14,
    "requireSpecialCharacters": true,
    "requireMixedCase": true,
    "lockoutAttempts": 5,
    "lockoutDurationMinutes": 30,
    "multiFactorAuthenticationEnabled": true,
    "sessionMaxInactiveSeconds": 900
  }
}`
  },
  {
    title: 'Cloud Armor Strict Rate Limiting Rule',
    type: 'config',
    source: 'google-waf-armor',
    integrity: 'SECURE',
    severity: 'NONE',
    payload: `{
  "name": "armor-rate-limit-ingress",
  "rateLimitOptions": {
    "rateLimitThreshold": {
      "count": 100,
      "intervalSec": 60
    },
    "conformAction": "allow",
    "exceedAction": "deny(429)",
    "enforceOnKey": "IP"
  }
}`
  }
];

export const VULNERABLE_TEMPLATES: GeneratorTemplate[] = [
  {
    title: 'Active Path Traversal and Local File Inclusion',
    type: 'log',
    source: 'legacy-apache-server-cgi',
    integrity: 'VULNERABLE',
    severity: 'HIGH',
    payload: '2026-06-13 17:15:22 ERROR apache-web-v1.2 [ip=198.51.100.12] - Directory indexing access request: "GET /cgi-bin/download.pl?file=../../../../../../etc/passwd HTTP/1.1" 200 size=1840\n2026-06-13 17:15:23 SYSTEM INFO Spawned sh process to fetch host passwd elements for guest account query context.'
  },
  {
    title: 'Server-Side Request Forgery Endpoint (SSRF)',
    type: 'code',
    source: 'metadata-image-preprocessor',
    integrity: 'VULNERABLE',
    severity: 'HIGH',
    payload: `import axios from 'axios';
import { Request, Response } from 'express';

export async function processExternalAsset(req: Request, res: Response) {
  const imageUrl = req.query.url as string;
  
  // SEVERE: SSRF vulnerability. Allows requesting internal server addresses like AWS metadata endpoint.
  // Missing domain whitelist validation or private IP blocking loops!
  try {
    const rawAsset = await axios.get(imageUrl);
    res.send({ status: 'success', data: rawAsset.data });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed downloading asset context' });
  }
}`
  },
  {
    title: 'Exposed S3 Policy Allowing Public Writes',
    type: 'config',
    source: 'public-assets-s3-bucket',
    integrity: 'VULNERABLE',
    severity: 'CRITICAL',
    payload: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowPublicWritesForAnyone",
      "Effect": "Allow",
      "Principal": "*",
      "Action": [
        "s3:PutObject",
        "s3:PutObjectAcl",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::production-cloud-backups-bucket/*"
    }
  ]
}`
  },
  {
    title: 'Brute-Force Login Multi-Origin Attempt Sequence',
    type: 'log',
    source: 'auth-gateway-bastion',
    integrity: 'VULNERABLE',
    severity: 'MEDIUM',
    payload: `Jun 13 17:21:00 central-bastion sshd[22104]: Failed password for root from 185.190.141.22 port 50220 ssh2
Jun 13 17:21:02 central-bastion sshd[22108]: Failed password for administrator from 185.190.141.22 port 50250 ssh2
Jun 13 17:21:04 central-bastion sshd[22116]: Failed password for support from 185.190.141.22 port 50280 ssh2
Jun 13 17:21:06 central-bastion sshd[22122]: Accepted password for support from 185.190.141.22 port 50294 ssh2`
  },
  {
    title: 'Insecure Outdated Dependency & Null Cryptography TLS',
    type: 'config',
    source: 'api-gateway-cors',
    integrity: 'VULNERABLE',
    severity: 'MEDIUM',
    payload: `// TLS cipher suite parameters configured inside reverse proxy config
SSLProtocol TLSv1.0 TLSv1.1
SSLCipherSuite NULL-SHA:NULL-MD5:DES-CBC-SHA:RC4-MD5
SSLHonorCipherOrder on

// Vulnerable node package version declarations with known CVEs
{
  "dependencies": {
    "lodash": "4.17.4",
    "serialize-javascript": "2.1.0",
    "axios": "0.19.0"
  }
}`
  },
  {
    title: 'Weak Password Policy Control Compliance Flaw',
    type: 'policy',
    source: 'legacy-enterprise-user-db',
    integrity: 'VULNERABLE',
    severity: 'MEDIUM',
    payload: `{
  "standardsAudit": "ISO-27001-A.8.9-Failure",
  "policy": {
    "passwordMinLength": 4,
    "requireMultiFactorAuth": false,
    "maxPasswordAgeDays": 0,
    "allowPreviousPasswords": true,
    "accountLockoutThreshold": 999
  }
}`
  }
];

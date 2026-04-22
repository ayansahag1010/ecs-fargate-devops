# ⚡ Self-Healing Cloud Platform

### Intelligent DevOps Pipeline for Automated Cloud Deployment  
**AWS ECS Fargate • Terraform IaC • GitHub Actions CI/CD**

---

![Architecture](https://img.shields.io/badge/AWS-ECS_Fargate-FF9900?style=for-the-badge&logo=amazon-aws)
![IaC](https://img.shields.io/badge/IaC-Terraform-7B42BC?style=for-the-badge&logo=terraform)
![CI/CD](https://img.shields.io/badge/CI/CD-GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions)
![Docker](https://img.shields.io/badge/Container-Docker-2496ED?style=for-the-badge&logo=docker)
![Node.js](https://img.shields.io/badge/Runtime-Node.js_20-339933?style=for-the-badge&logo=node.js)

A production-grade, self-healing cloud infrastructure that automatically detects failures, recovers containers, scales on demand, and deploys with zero downtime — fully automated with Infrastructure as Code.

---

## 📐 Architecture

```
                    ┌──────────────────────────────────────────────────┐
                    │                  AWS Cloud (ap-south-1)          │
                    │                                                  │
 Users ──HTTP──►    │  ┌─────────┐     ┌──────────────────────────┐   │
                    │  │   ALB   │────►│   ECS Fargate Cluster    │   │
                    │  │ (Public)│     │                          │   │
                    │  │  :80    │     │  ┌──────┐  ┌──────┐     │   │
                    │  └─────────┘     │  │Task 1│  │Task N│     │   │
                    │       │          │  │(Node)│  │(Auto)│     │   │
                    │       │          │  └──┬───┘  └──┬───┘     │   │
                    │  Health Check    │     │         │          │   │
                    │  /health (30s)   └─────┼─────────┼──────────┘   │
                    │                        │         │               │
                    │                   ┌────▼─────────▼────┐         │
                    │                   │   CloudWatch Logs  │         │
                    │                   │   + Alarms (CPU)   │         │
                    │                   └───────────────────┘         │
                    │                                                  │
                    │  ┌──────┐  ┌────────────┐  ┌───────────────┐   │
                    │  │ ECR  │  │ VPC/Subnets│  │ IAM (Least    │   │
                    │  │Repo  │  │ 2-AZ HA    │  │  Privilege)   │   │
                    │  └──────┘  └────────────┘  └───────────────┘   │
                    └──────────────────────────────────────────────────┘
                              ▲
                              │ Docker Push
                    ┌─────────┴─────────┐
                    │  GitHub Actions    │
                    │  CI/CD Pipeline    │
                    │  (on push: main)   │
                    └───────────────────┘
```

### 🔄 Request Flow
1. User sends HTTP request to **ALB public DNS**
2. ALB routes to a healthy **ECS Fargate task** via target group
3. **Express.js** processes request and returns response
4. Application logs stream to **CloudWatch** in real-time

### 🛡️ Self-Healing Flow
1. ALB health checks ping `/health` every **30 seconds**
2. **3 consecutive failures** → task marked unhealthy
3. ECS scheduler **terminates** the unhealthy task
4. **New task launches** automatically to maintain desired count
5. Deployment circuit breaker **rolls back** failed deployments

### 📈 Auto-Scaling Logic
- CloudWatch monitors **CPU utilization** across all tasks
- CPU > **70%** → scale **out** (add tasks, max 4)
- CPU < **70%** → scale **in** (remove tasks, min 1)
- **60s** scale-out cooldown, **300s** scale-in cooldown

---

## 🗂️ Project Structure

```
ecs-fargate-devops/
├── app/                          # Application code
│   ├── public/                   # Static frontend
│   │   ├── index.html            # Professional SPA
│   │   └── css/
│   │       └── styles.css        # Premium dark-mode design
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── healthController.js   # /health endpoint
│   │   │   └── homeController.js     # Home + API endpoints
│   │   ├── middleware/
│   │   │   ├── errorHandler.js       # 404 + global error handler
│   │   │   └── logger.js            # Winston structured logging
│   │   └── routes/
│   │       └── index.js             # Route definitions
│   ├── server.js                 # Express entry point
│   ├── package.json              # Dependencies
│   └── .env.example              # Environment template
├── infra/                        # Terraform IaC
│   ├── provider.tf               # AWS provider config
│   ├── variables.tf              # Configurable variables
│   ├── main.tf                   # All AWS resources
│   └── outputs.tf                # Deployment outputs
├── .github/
│   └── workflows/
│       └── deploy.yml            # CI/CD pipeline
├── Dockerfile                    # Multi-stage build
├── .dockerignore                 # Docker context exclusions
├── .gitignore                    # Git exclusions
└── README.md                     # This file
```

---

## 🛠️ AWS Services & Why

| Service | Purpose |
|---------|---------|
| **VPC** | Isolated network with 2 public subnets across AZs for HA |
| **ALB** | Distributes traffic, performs health checks, enables zero-downtime deploys |
| **ECS Fargate** | Serverless containers — no EC2 management, pay per task |
| **ECR** | Private Docker registry integrated with ECS |
| **IAM** | Least-privilege roles scoped to specific resources |
| **CloudWatch** | Centralized logging, CPU metrics, and alarms |
| **Auto Scaling** | CPU-based scaling (1-4 tasks) for cost optimization |

---

## 🚀 Step-by-Step Deployment

### Prerequisites
- [AWS CLI v2](https://aws.amazon.com/cli/) installed and configured
- [Terraform >= 1.5](https://www.terraform.io/downloads)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js >= 18](https://nodejs.org/)
- AWS account with programmatic access

### Step 1: Clone & Install

```powershell
git clone https://github.com/YOUR_USERNAME/ecs-fargate-devops.git
cd ecs-fargate-devops

# Install app dependencies
cd app
npm install
cd ..
```

### Step 2: Run Locally

```powershell
cd app
npm start
# Open http://localhost:80
cd ..
```

### Step 3: Docker Build & Test

```powershell
# Build the image
docker build -t selfheal-cloud:latest .

# Run locally
docker run -d -p 8080:80 --name selfheal-test selfheal-cloud:latest

# Test
curl http://localhost:8080
curl http://localhost:8080/health

# Cleanup
docker stop selfheal-test
docker rm selfheal-test
```

### Step 4: Deploy Infrastructure with Terraform

```powershell
cd infra

# Initialize Terraform
terraform init

# Preview changes
terraform plan

# Deploy (type 'yes' when prompted)
terraform apply

# Save the outputs
terraform output
```

> **Note:** The first `terraform apply` creates the ECR repo. You need to push an image before the ECS service becomes healthy.

### Step 5: Push Docker Image to ECR

```powershell
# Set variables
$AWS_ACCOUNT_ID = "607428916698"
$AWS_REGION = "ap-south-1"
$ECR_REPO = "selfheal-cloud"

# Login to ECR
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"

# Tag the image
docker tag selfheal-cloud:latest "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}:latest"

# Push to ECR
docker push "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}:latest"
```

### Step 6: Force ECS Service to Pull New Image

```powershell
aws ecs update-service --cluster selfheal-cloud-cluster --service selfheal-cloud-service --force-new-deployment --region ap-south-1
```

### Step 7: Access the Application

```powershell
# Get ALB DNS from Terraform output
cd infra
terraform output alb_dns_name

# Or from AWS CLI
aws elbv2 describe-load-balancers --names selfheal-cloud-alb --query "LoadBalancers[0].DNSName" --output text --region ap-south-1
```

Open the URL in your browser — your app is live! 🎉

---

## 🔁 CI/CD Setup (GitHub Actions)

### Required GitHub Secrets

Go to **Repository → Settings → Secrets → Actions** and add:

| Secret | Value |
|--------|-------|
| `AWS_ACCESS_KEY_ID` | Your IAM access key |
| `AWS_SECRET_ACCESS_KEY` | Your IAM secret key |

### How It Works
1. Push to `main` branch triggers the workflow
2. Builds Docker image with commit SHA tag
3. Pushes to ECR (both SHA and `latest` tags)
4. Downloads current ECS task definition
5. Renders new image into task definition
6. Deploys to ECS and waits for stability

---

## 🧪 Testing & Validation

### Test Endpoints

```powershell
$ALB_URL = "YOUR_ALB_DNS_HERE"

# Homepage
curl http://$ALB_URL/

# Health check
curl http://$ALB_URL/health

# API info
curl http://$ALB_URL/api/info

# System status
curl http://$ALB_URL/api/status
```

### Simulate Container Failure

```powershell
# List running tasks
aws ecs list-tasks --cluster selfheal-cloud-cluster --service-name selfheal-cloud-service --region ap-south-1

# Stop a task (ECS will auto-replace it)
aws ecs stop-task --cluster selfheal-cloud-cluster --task "TASK_ARN_HERE" --reason "Testing self-healing" --region ap-south-1

# Watch recovery (new task starts within ~30 seconds)
aws ecs describe-services --cluster selfheal-cloud-cluster --services selfheal-cloud-service --query "services[0].{desired:desiredCount,running:runningCount,pending:pendingCount}" --region ap-south-1
```

### Simulate Load (Optional)

```powershell
# Simple load test with PowerShell
1..100 | ForEach-Object -Parallel {
    Invoke-WebRequest -Uri "http://YOUR_ALB_DNS/health" -UseBasicParsing | Out-Null
} -ThrottleLimit 20
```

---

## 📊 Monitoring & Logs

### View CloudWatch Logs

1. Open **AWS Console → CloudWatch → Log Groups**
2. Select `/ecs/selfheal-cloud`
3. Click on the latest log stream (`ecs/selfheal-cloud-container/TASK_ID`)

### Via CLI

```powershell
# View recent logs
aws logs tail "/ecs/selfheal-cloud" --since 1h --follow --region ap-south-1
```

### CloudWatch Alarms
- **selfheal-cloud-high-cpu** — Triggers when CPU > 80% for 4 minutes
- **selfheal-cloud-unhealthy-hosts** — Triggers when ALB detects unhealthy targets

---

## 💰 Cost Optimization (Free Tier)

| Resource | Configuration | Estimated Cost |
|----------|--------------|----------------|
| ECS Fargate | 0.25 vCPU, 512MB, 1 task | ~$9/month |
| ALB | 1 ALB, minimal traffic | ~$16/month |
| ECR | <500MB images | Free tier |
| CloudWatch | 7-day retention | Free tier |
| VPC/Networking | Standard | Free |

> **To minimize costs:** destroy infrastructure when not in use.

---

## 🧹 Cleanup (Destroy Everything)

```powershell
cd infra

# Destroy all AWS resources
terraform destroy

# Type 'yes' when prompted
```

---

## 📋 Execution Checklist

- [ ] AWS CLI configured with valid credentials
- [ ] Terraform installed (>= 1.5)
- [ ] Docker Desktop running
- [ ] Node.js installed (>= 18)
- [ ] `npm install` completed in `app/` directory
- [ ] App tested locally (`npm start`)
- [ ] Docker image built and tested
- [ ] `terraform init` successful
- [ ] `terraform apply` completed
- [ ] Docker image pushed to ECR
- [ ] ECS service updated / forced new deployment
- [ ] App accessible via ALB DNS URL
- [ ] Health endpoint returning `200 OK`
- [ ] GitHub secrets configured (for CI/CD)
- [ ] Self-healing tested (stop task → auto-recovery)

---

## 📄 License

MIT License — Free for personal and commercial use.

---

<p align="center">
  <strong>Built with ❤️ for Production-Grade DevOps</strong><br>
  AWS ECS Fargate • Terraform • Docker • GitHub Actions
</p>

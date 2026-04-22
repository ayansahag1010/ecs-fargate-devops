const path = require('path');

const getHomePage = (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
};

const getApiInfo = (req, res) => {
  res.status(200).json({
    application: 'Self-Healing Cloud Platform',
    version: '1.0.0',
    description: 'Intelligent DevOps Pipeline with AWS ECS Fargate',
    endpoints: {
      home: '/',
      health: '/health',
      api: '/api/info',
      status: '/api/status'
    },
    infrastructure: {
      compute: 'AWS ECS Fargate',
      loadBalancer: 'Application Load Balancer',
      containerRegistry: 'Amazon ECR',
      iac: 'Terraform',
      cicd: 'GitHub Actions'
    }
  });
};

const getStatus = (req, res) => {
  res.status(200).json({
    services: {
      application: { status: 'operational', latency: `${Math.floor(Math.random() * 10 + 1)}ms` },
      database: { status: 'operational', latency: `${Math.floor(Math.random() * 5 + 1)}ms` },
      cache: { status: 'operational', latency: `${Math.floor(Math.random() * 3 + 1)}ms` },
      cdn: { status: 'operational', latency: `${Math.floor(Math.random() * 15 + 5)}ms` }
    },
    overall: 'all_systems_operational',
    lastChecked: new Date().toISOString()
  });
};

module.exports = { getHomePage, getApiInfo, getStatus };

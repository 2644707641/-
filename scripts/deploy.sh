#!/bin/bash

# 部署脚本
# 用于自动化部署养猪场管理系统

set -e

# 配置变量
APP_NAME=\"pig-farm-frontend\"
DOCKER_IMAGE=\"$APP_NAME:latest\"
CONTAINER_NAME=\"$APP_NAME-container\"
PORT=80

# 颜色输出
RED='\\033[0;31m'
GREEN='\\033[0;32m'
YELLOW='\\033[1;33m'
NC='\\033[0m' # No Color

# 日志函数
log_info() {
    echo -e \"${GREEN}[INFO]${NC} $1\"
}

log_warn() {
    echo -e \"${YELLOW}[WARN]${NC} $1\"
}

log_error() {
    echo -e \"${RED}[ERROR]${NC} $1\"
}

# 检查Docker是否安装
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error \"Docker is not installed. Please install Docker first.\"
        exit 1
    fi
    log_info \"Docker is available\"
}

# 停止并删除旧容器
stop_old_container() {
    if docker ps -a --format 'table {{.Names}}' | grep -q \"^$CONTAINER_NAME$\"; then
        log_info \"Stopping old container: $CONTAINER_NAME\"
        docker stop $CONTAINER_NAME
        docker rm $CONTAINER_NAME
    else
        log_info \"No existing container found\"
    fi
}

# 删除旧镜像
remove_old_image() {
    if docker images --format 'table {{.Repository}}:{{.Tag}}' | grep -q \"^$DOCKER_IMAGE$\"; then
        log_info \"Removing old image: $DOCKER_IMAGE\"
        docker rmi $DOCKER_IMAGE
    else
        log_info \"No existing image found\"
    fi
}

# 构建新镜像
build_image() {
    log_info \"Building Docker image: $DOCKER_IMAGE\"
    docker build -t $DOCKER_IMAGE .
}

# 运行新容器
run_container() {
    log_info \"Running new container: $CONTAINER_NAME\"
    docker run -d \n        --name $CONTAINER_NAME \n        --restart unless-stopped \n        -p $PORT:80 \n        $DOCKER_IMAGE
}

# 健康检查
health_check() {
    log_info \"Performing health check...\"
    sleep 10
    
    if curl -f http://localhost:$PORT > /dev/null 2>&1; then
        log_info \"Health check passed! Application is running at http://localhost:$PORT\"
    else
        log_error \"Health check failed! Please check the application logs.\"
        docker logs $CONTAINER_NAME
        exit 1
    fi
}

# 清理未使用的Docker资源
cleanup() {
    log_info \"Cleaning up unused Docker resources...\"
    docker system prune -f
}

# 显示帮助信息
show_help() {
    echo \"Usage: $0 [OPTIONS]\"
    echo \"Deploy the Pig Farm Management System\"
    echo \"\"
    echo \"Options:\"
    echo \"  -h, --help     Show this help message\"
    echo \"  -p, --port     Specify the port (default: 80)\"
    echo \"  --no-cleanup   Skip Docker cleanup\"
    echo \"  --no-health    Skip health check\"
    echo \"\"
    echo \"Examples:\"
    echo \"  $0                 # Deploy with default settings\"
    echo \"  $0 -p 8080         # Deploy on port 8080\"
    echo \"  $0 --no-cleanup   # Deploy without cleanup\"
}

# 主函数
main() {
    local skip_cleanup=false
    local skip_health=false
    
    # 解析命令行参数
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -p|--port)
                PORT=\"$2\"
                shift 2
                ;;
            --no-cleanup)
                skip_cleanup=true
                shift
                ;;
            --no-health)
                skip_health=true
                shift
                ;;
            *)
                log_error \"Unknown option: $1\"
                show_help
                exit 1
                ;;
        esac
    done
    
    log_info \"Starting deployment of $APP_NAME on port $PORT\"
    
    # 执行部署步骤
    check_docker
    stop_old_container
    remove_old_image
    build_image
    run_container
    
    if [ \"$skip_health\" = false ]; then
        health_check
    fi
    
    if [ \"$skip_cleanup\" = false ]; then
        cleanup
    fi
    
    log_info \"Deployment completed successfully!\"
    log_info \"Application is available at: http://localhost:$PORT\"
}

# 捕获错误并清理
trap 'log_error \"Deployment failed! Check the logs above for details.\"' ERR

# 执行主函数
main \"$@\"
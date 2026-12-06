output "resource_group_name" {
  description = "Resource group name."
  value       = azurerm_resource_group.main.name
}

output "public_ip_address" {
  description = "Public IPv4 address of the VM (use for DNS A record / SSH)."
  value       = azurerm_public_ip.main.ip_address
}

output "ssh_command" {
  description = "Example SSH command."
  value       = "ssh ${var.admin_username}@${azurerm_public_ip.main.ip_address}"
}

output "vm_id" {
  description = "Azure VM resource ID."
  value       = azurerm_linux_virtual_machine.main.id
}

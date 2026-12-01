-- Enable RLS on all tenant-scoped tables
ALTER TABLE "Role" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Employee" ENABLE ROW LEVEL SECURITY;

-- Force RLS even for table owners (optional, recommended if using a non-superuser app role)
-- ALTER TABLE "Role" FORCE ROW LEVEL SECURITY;

-- Create tenant isolation policies
CREATE POLICY tenant_isolation_role ON "Role"
  USING ("tenantId" = current_setting('app.current_tenant', true));

CREATE POLICY tenant_isolation_user ON "User"
  USING ("tenantId" = current_setting('app.current_tenant', true));

CREATE POLICY tenant_isolation_employee ON "Employee"
  USING ("tenantId" = current_setting('app.current_tenant', true));
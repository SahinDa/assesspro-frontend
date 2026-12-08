import { Building2, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OrgStatusBadge from './OrgStatusBadge';
import type { AdminOrganizationItem } from '@/types/admin.types';

interface OrgDirectoryCardProps {
  org: AdminOrganizationItem;
  onInspect: (org: AdminOrganizationItem) => void;
}

export default function OrgDirectoryCard({ org, onInspect }: OrgDirectoryCardProps) {
  return (
    <Card className="rounded-2xl border-slate-200/80 bg-white hover:border-indigo-200 hover:shadow-xs transition-all">
      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {org.profile_pic ? (
            <img
              src={org.profile_pic}
              alt={org.name}
              className="h-10 w-10 rounded-xl object-cover border border-slate-200/80 shrink-0"
            />
          ) : (
            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
              <Building2 className="h-4 w-4" />
            </div>
          )}

          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900">{org.name}</h3>
              <OrgStatusBadge status={org.status} />
            </div>
            {(org.owner_name || org.owner_email) && (
              <p className="text-xs text-slate-400">
                {[org.owner_name, org.owner_email].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end border-t sm:border-t-0 pt-3 sm:pt-0">
          <Button
            size="sm"
            onClick={() => onInspect(org)}
            className="rounded-xl text-xs h-8 px-3 gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            <span>Inspect Hub</span>
            <ExternalLink className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

-- Create enum for risk status
CREATE TYPE public.risk_status AS ENUM ('clean', 'suspect', 'wanted', 'suspect_detained', 'imprisoned');

-- Create persons table
CREATE TABLE public.persons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  id_number TEXT NOT NULL,
  phone TEXT DEFAULT '',
  nationality TEXT DEFAULT '',
  status risk_status NOT NULL DEFAULT 'clean',
  prison_name TEXT DEFAULT '',
  last_location TEXT DEFAULT 'לא ידוע',
  last_location_coords DOUBLE PRECISION[] DEFAULT ARRAY[31.7683, 35.2137],
  notes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create vehicles table
CREATE TABLE public.vehicles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  sub_model TEXT DEFAULT '',
  color TEXT NOT NULL,
  plate TEXT NOT NULL,
  engine_number TEXT DEFAULT '',
  owner_person_id UUID REFERENCES public.persons(id) ON DELETE SET NULL,
  flagged BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create audit logs table
CREATE TABLE public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action TEXT NOT NULL,
  username TEXT NOT NULL,
  details TEXT DEFAULT '',
  entity_type TEXT DEFAULT '',
  entity_id TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Persons policies - allow all for anon (no auth system, login is handled in-app)
CREATE POLICY "Anyone can view persons" ON public.persons FOR SELECT USING (true);
CREATE POLICY "Anyone can insert persons" ON public.persons FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update persons" ON public.persons FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete persons" ON public.persons FOR DELETE USING (true);

-- Vehicles policies
CREATE POLICY "Anyone can view vehicles" ON public.vehicles FOR SELECT USING (true);
CREATE POLICY "Anyone can insert vehicles" ON public.vehicles FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update vehicles" ON public.vehicles FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete vehicles" ON public.vehicles FOR DELETE USING (true);

-- Audit logs policies
CREATE POLICY "Anyone can view audit_logs" ON public.audit_logs FOR SELECT USING (true);
CREATE POLICY "Anyone can insert audit_logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- Update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers
CREATE TRIGGER update_persons_updated_at
  BEFORE UPDATE ON public.persons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

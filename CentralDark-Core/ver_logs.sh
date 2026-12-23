#!/bin/bash
# Monitor do Builder. A interface antiga foi retirada do projeto.
exec docker logs -f --tail 30 CentralDark-Builder

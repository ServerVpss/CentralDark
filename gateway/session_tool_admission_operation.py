"""Native FIFO admission for a structured tool review. No provider execution."""
import asyncio
import re
import time
from gateway.config import Platform
from gateway.owner_identity import same_owner
from persistence.core.errors import AuthorityRefusal

MARKER="tool_admission_operation_v1"
DISPLAY="Review this exact native tool request. Approval records a decision only; no provider execution."
RUN_ID=re.compile(r"run_[a-f0-9]{32}")
DIGEST=re.compile(r"[a-f0-9]{64}")
_KEYS={"mode","tool_name","arguments_sha256","request_sha256","schema_sha256","plan_sha256",
       "run_id","owner_scope","target_session_id"}

def display_for(mode):
    if mode=="pending_native_execution":
        return "Authorize one exact native provider tool call. Explicit native approval required; an external effect may occur."
    return DISPLAY

def render_effect_description(marker,args):
    """Never ask for an effect approval with an omitted or obscured argument."""
    from agent.redact import redact_for_egress,REDACTION_UNAVAILABLE
    import json
    raw_display=json.dumps(args,ensure_ascii=False)
    shown=redact_for_egress(raw_display,urls=True)
    # Generic tool metadata cannot establish that an obscured argument is not
    # an essential target. Refuse rather than reveal it or authorize blindly.
    if shown==REDACTION_UNAVAILABLE or shown!=raw_display:
        raise PermissionError("native consent presentation unavailable")
    description=("Authorize exactly one provider tool call with the arguments shown; this may cause an external effect."
                 +" Tool: "+marker["tool_name"]+"; arguments: "+shown
                 +"; exact request SHA256: "+marker["request_sha256"]+"; plan SHA256: "+marker["plan_sha256"]+".")
    if len(description)>3000:
        raise PermissionError("native consent presentation exceeds review limit")
    return description

def native_execution_ready(adapter):
    """Owner's existing API platform config, pinned at startup and re-read before effect.
    Literal bool only. No legacy fallback, runtime request flag, key, or automatic enable.
    """
    try:
        from gateway.config import PlatformConfig,platform_value
        from gateway.config_loader import read_yaml_layers,_merge_yaml_platform_blocks
        from hermes_constants import get_hermes_home
        from pathlib import Path
        if adapter.config.extra.get("exact_tool_execution_enabled") is not True:
            return False
        with adapter._profile_scope("default"):
            yaml_cfg=read_yaml_layers(Path(get_hermes_home()),strict_managed=True,local_file=True)
            blocks=_merge_yaml_platform_blocks(yaml_cfg,frozenset({"api_server"}),{},strict_managed=True)
        block=None
        for key,value in blocks.items():
            if platform_value(key)=="api_server" and isinstance(value,dict):
                block=value
        return block is not None and PlatformConfig.from_dict(block).extra.get("exact_tool_execution_enabled") is True
    except Exception:
        return False

def _api_profile_name(authority,ref):
    """Translate trusted owner HOME identity to the existing default API profile slug.

    The REST integration is default-profile scoped; an arbitrary HOME/name is
    not accepted. The native symbolic default ID remains supported for legacy
    in-process authorities; real authorities carry a canonical absolute HOME.
    """
    from pathlib import Path
    from hermes_cli.profiles import profile_matches_home
    if ref.profile_id!=authority.profile_id:
        raise AuthorityRefusal("permission_denied")
    profile_id=authority.profile_id
    if profile_id=="default":
        return "default"
    if (not isinstance(profile_id,str) or not Path(profile_id).is_absolute()
            or not profile_matches_home("default",Path(profile_id))):
        raise AuthorityRefusal("permission_denied")
    return "default"


def check_target(authority,ref,principal):
    _api_profile_name(authority,ref)
    from gateway.platforms.api_server_bot_chat import bot_chat_tip
    live=authority.sessions.get(ref.session_id)
    if (live is None or live.source is None or live.source.platform!=Platform.LOCAL
            or ref.profile_id!=authority.profile_id or not same_owner(live.source.user_id,principal)):
        raise AuthorityRefusal("permission_denied")
    tip=bot_chat_tip(authority,ref.session_id)
    if tip is None or authority.logical_owner(tip["id"])!=ref.session_id:
        raise AuthorityRefusal("permission_denied")

def _bound_plan(authority,ref,marker):
    adapter=authority.runner.adapters.get(Platform.API_SERVER)
    record=getattr(adapter,"_tool_admission_owner_bindings",{}).get(marker["run_id"])
    if (not record or record[0] is not authority or record[1]!=ref.session_id
            or record[2]!=marker["owner_scope"] or record[4]!=marker):
        raise AuthorityRefusal("permission_denied")
    return adapter,record[3]

def validate(authority,ref,principal,request_id,marker):
    if (not isinstance(marker,dict) or set(marker)!=_KEYS
            or not isinstance(marker["run_id"],str) or not RUN_ID.fullmatch(marker["run_id"])
            or marker["run_id"]!=request_id or marker["target_session_id"]!=ref.session_id
            or marker["mode"] not in ("pending_native_approval","pending_native_execution")
            or not isinstance(marker["tool_name"],str) or not re.fullmatch(r"mcp__[A-Za-z0-9_-]{1,59}",marker["tool_name"])
            or any(not isinstance(marker[k],str) or not DIGEST.fullmatch(marker[k]) for k in
                   ("arguments_sha256","request_sha256","schema_sha256","plan_sha256","owner_scope"))):
        raise AuthorityRefusal("invalid_params")
    check_target(authority,ref,principal)
    _bound_plan(authority,ref,marker)
    return dict(marker)

def check_row(authority,ref,row):
    marker=validate(authority,ref,row["principal_id"],row["request_id"],row["payload"].get(MARKER))
    if row["payload"].get("text")!=display_for(marker["mode"]) or row.get("batch_ids") or row.get("intent")!="queue":
        raise AuthorityRefusal("invalid_params")
    return marker

async def prepare_claimed(authority,ref,row):
    from approval.gate import register_gateway_notify,unregister_gateway_notify,_run_approval_gate,resolve_gateway_approval
    from approval.context import set_current_session_key,reset_current_session_key
    from gateway.session_authorities import owner_scope
    from gateway.platforms.api_server_runs import _validate_tool_admission_plan
    from gateway.session_prompt_restore import require_tool_admission_live_receipt
    from agent.redact import redact_for_egress,REDACTION_UNAVAILABLE
    import json
    marker=check_row(authority,ref,row)
    adapter,plan=_bound_plan(authority,ref,marker)
    def revalidate():
        with adapter._profile_scope(_api_profile_name(authority,ref)):
            fresh=_validate_tool_admission_plan(adapter,plan["invocation"],marker["request_sha256"],marker["mode"])
        if (fresh["entry"] is not plan["entry"] or fresh["marker"]!=plan["marker"]
                or any(a is not b for a,b in zip(fresh["binding"][:3],plan["binding"][:3]))
                or fresh["binding"][3:]!=plan["binding"][3:] or fresh["native_policy"]!=plan["native_policy"]):
            raise AuthorityRefusal("permission_denied")
    await asyncio.to_thread(revalidate)
    generation=row["generation"]
    authority.check_approval_generation(ref.session_id,generation)
    route="tool_admission-owner-"+marker["run_id"]
    binding={"run_id":marker["run_id"],"scope_sha256":marker["request_sha256"],
             "plan_sha256":marker["plan_sha256"],"owner_scope":marker["owner_scope"],
             "principal_id":row["principal_id"],"profile_id":ref.profile_id,
             "session_id":ref.session_id,"admission_id":row["admission_id"]}
    execution=marker["mode"]=="pending_native_execution"
    if execution:
        if not native_execution_ready(adapter):raise AuthorityRefusal("permission_denied")
        binding["mode"]="pending_native_execution"
    prompt={}
    def notify(data):
        prompt["id"]=data["request_id"]
        authority.register_approval(ref.session_id,generation,route,{**data,"tool_admission_receipt":binding},
                                    timeout_s=data.get("timeout_s"))
    shown=redact_for_egress(json.dumps(plan["invocation"]["arguments"],ensure_ascii=False),urls=True)
    if shown==REDACTION_UNAVAILABLE: raise AuthorityRefusal("permission_denied")
    def wait():
        with owner_scope(authority):
            token=set_current_session_key(route)
            register_gateway_notify(route,notify)
            try:
                description=(render_effect_description(marker,plan["invocation"]["arguments"]) if execution else
                    DISPLAY+" Tool: "+marker["tool_name"]+"; arguments: "+shown[:3000]+
                    "; exact request SHA256: "+marker["request_sha256"]+"; plan SHA256: "+marker["plan_sha256"]+".")
                if execution and plan["native_policy"][0]=="ask":
                    from approval.tool_policy import _ask,_rule_names,evaluate_tool_policy
                    from gateway.platforms.api_server_runs import _exact_owner_policy
                    name,args=plan["invocation"]["name"],plan["invocation"]["arguments"]
                    with adapter._profile_scope(_api_profile_name(authority,ref)):
                        if _exact_owner_policy(name,args,allow_ask=True)!=plan["native_policy"]:
                            return {"approved":False}
                        _,deciding,_=evaluate_tool_policy(name,args)
                        blocked=_ask(name,args,None,_rule_names(deciding),exact_prompt={
                            "description":description,
                            "pattern_key":"tool-admission:"+marker["plan_sha256"]+":"+marker["run_id"],
                            "display_target":"<native-tool-execution> (one exact policy ask)"})
                    return {"approved":blocked is None}
                return _run_approval_gate(pattern_key="tool-admission:"+marker["plan_sha256"]+":"+marker["run_id"],
                    description=description,display_target="<native-tool-execution> (one exact call)" if execution else "<native-tool-admission> (review only)",
                    autoapprove_log_prefix="tool-admission",require_human=True,once_only=True,fail_closed_when_no_human=True)
            finally:
                unregister_gateway_notify(route)
                reset_current_session_key(token)
    task=asyncio.create_task(asyncio.to_thread(wait))
    try:
        while not task.done():
            if authority.pending_stops.get(ref.session_id)==generation or authority.delivered_stops.get(ref.session_id)==generation:
                if prompt.get("id"):resolve_gateway_approval(route,"deny",request_id=prompt["id"])
            await asyncio.sleep(.05)
        verdict=await task
        approved=bool(verdict.get("approved"))
        if approved:
            try:
                await require_tool_admission_live_receipt(authority,ref,row,prompt["id"],binding)
                await asyncio.to_thread(revalidate)
            except Exception:
                approved=False
    except asyncio.CancelledError:
        if prompt.get("id"):resolve_gateway_approval(route,"deny",request_id=prompt["id"])
        raise
    if approved and execution and native_execution_ready(adapter):
        try:
            from gateway.platforms.api_server_runs import _execute_exact_tool,_validate_exact_tool
            from gateway.session_prompt_ledger import claim_tool_execution_receipt,require_claimed_tool_execution
            from gateway.session_persistence import authority_persistence
            meta=authority_persistence(authority).state_meta
            authority.check_approval_generation(ref.session_id,generation)
            def current():
                authority.check_approval_generation(ref.session_id,generation)
                if (authority.pending_stops.get(ref.session_id)==generation
                        or authority.delivered_stops.get(ref.session_id)==generation
                        or not native_execution_ready(adapter)):
                    raise AuthorityRefusal("permission_denied")
                check_row(authority,ref,row)
            current()
            claimed_at=await asyncio.to_thread(claim_tool_execution_receipt,meta,ref.session_id,prompt["id"],
                                generation=generation,epoch=authority.epoch,now=time.time(),binding=binding)
            def permit():
                current()
                require_claimed_tool_execution(meta,ref.session_id,prompt["id"],generation=generation,
                        epoch=authority.epoch,now=time.time(),binding=binding,claimed_at=claimed_at)
            def exact_worker():
                with adapter._profile_scope(_api_profile_name(authority,ref)):
                    permit()
                    call=_validate_exact_tool(adapter,plan["invocation"],pending_native=True)
                    if (call[2] is not plan["entry"] or call[3]!=marker["schema_sha256"]
                            or any(a is not b for a,b in zip(call[4][:3],plan["binding"][:3]))
                            or call[4][3:]!=plan["binding"][3:]):
                        raise AuthorityRefusal("permission_denied")
                    return _execute_exact_tool(adapter,call,marker["run_id"],permit=permit,expected_policy=plan["native_policy"])
            state,output=await asyncio.to_thread(exact_worker)
            message="Native exact provider call returned." if state=="completed" else "Native exact provider effect uncertain."
            result={"final_response":message,"messages":[],"failed":state!="completed","completed":state=="completed",
                    "tool_execution_state":state,"tool_execution_output":output}
        except Exception:
            message="Native exact execution refused; no automatic retry."
            result={"final_response":message,"messages":[],"failed":True,"completed":False,"error":"tool_execution_refused"}
    else:
        message="Native review decision recorded; no provider effect." if approved else "Native review denied, stopped or expired; no provider effect."
        result={"final_response":message,"messages":[],"failed":not approved,"completed":approved,
                "tool_admission_receipt":approved and not execution}
        if not approved:result["error"]="tool_admission_not_granted"
        if approved and execution:
            result.update(failed=True,completed=False,error="tool_execution_not_enabled")
    authority.pending_results[row["admission_id"]]={"result":result,"usage":{}}
    return message

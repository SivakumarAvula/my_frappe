# ============================================================
#  Frappe v15 AI Assistant — frappe_v15_ai_assistant.py
#  Place at: apps/details/details/api/frappe_v15_ai_assistant.py
# ============================================================
 
import frappe
import json
import requests
 
 
def get_api_key():
    """Get Anthropic API key from Site Settings or frappe.conf"""
    # Option 1: Store in frappe.conf (frappe-bench/sites/<site>/site_config.json)
    key = frappe.conf.get("anthropic_api_key")
    if key:
        return key
 
    # Option 2: Store in a Single DocType (e.g. "AI Settings")
    # Uncomment below if you create that doctype:
    # try:
    #     key = frappe.db.get_single_value("AI Settings", "anthropic_api_key")
    #     if key:
    #         return key
    # except Exception:
    #     pass
 
    frappe.throw("Anthropic API key not configured. Add 'anthropic_api_key' to site_config.json")
 
 
@frappe.whitelist()
def chat(message, context=None, history=None):
    """
    Main chat endpoint called from frappe_v15_ai_assistant.js
    
    Args:
        message  : User's question string
        context  : JSON string of Frappe data fetched on frontend
        history  : JSON string of previous chat turns [{role, content}, ...]
    
    Returns:
        dict with 'response' (string) and 'quick_replies' (list)
    """
    # ── Guard ──
    frappe.only_for(["System Manager", "Administrator", "All"])
 
    api_key = get_api_key()
 
    # Parse inputs
    ctx_data = {}
    if context:
        try:
            ctx_data = json.loads(context)
        except Exception:
            ctx_data = {}
 
    chat_history = []
    if history:
        try:
            chat_history = json.loads(history)
        except Exception:
            chat_history = []
 
    # ── System prompt ──
    site_name = frappe.local.site
    user_name = frappe.session.user
    today = frappe.utils.today()
 
    system_prompt = f"""You are Frappe 15 AI Assistant — a smart, concise ERP assistant built into a Frappe/ERPNext application.
 
Site: {site_name}
Logged-in user: {user_name}
Today's date: {today}
 
Your job:
- Answer questions about the user's business data (tasks, invoices, customers, leads, tickets, sales, etc.)
- Use the real Frappe data provided in <data> tags when answering.
- Be concise. Use bullet points and bold (**text**) for numbers/names.
- After your answer, always suggest 2-3 follow-up quick reply options as a JSON list in this exact format at the very end:
  QUICK_REPLIES: ["Option 1", "Option 2", "Option 3"]
- Never fabricate data. If data is empty, say so and suggest next steps.
- Speak naturally, like a helpful business analyst.
"""
 
    # ── Build user message with context ──
    user_content = f"{message}"
    if ctx_data:
        user_content += f"\n\n<data>{json.dumps(ctx_data, indent=2)}</data>"
 
    # ── Build messages array ──
    messages = []
 
    # Include previous turns (max 10)
    for turn in chat_history[-10:]:
        if turn.get("role") in ("user", "assistant") and turn.get("content"):
            messages.append({"role": turn["role"], "content": turn["content"]})
 
    # Add current user message
    messages.append({"role": "user", "content": user_content})
 
    # ── Call Anthropic API ──
    headers = {
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
    }
 
    payload = {
        "model": "claude-sonnet-4-20250514",
        "max_tokens": 1024,
        "system": system_prompt,
        "messages": messages
    }
 
    try:
        resp = requests.post(
            "https://api.anthropic.com/v1/messages",
            headers=headers,
            json=payload,
            timeout=30
        )
        resp.raise_for_status()
        data = resp.json()
 
        full_text = data["content"][0]["text"]
 
        # ── Parse quick replies out of response ──
        quick_replies = []
        response_text = full_text
 
        if "QUICK_REPLIES:" in full_text:
            parts = full_text.split("QUICK_REPLIES:", 1)
            response_text = parts[0].strip()
            try:
                qr_raw = parts[1].strip()
                quick_replies = json.loads(qr_raw)
                if not isinstance(quick_replies, list):
                    quick_replies = []
            except Exception:
                quick_replies = []
 
        return {
            "response": response_text,
            "quick_replies": quick_replies[:4]  # max 4
        }
 
    except requests.exceptions.Timeout:
        frappe.log_error("Frappe 15 AI: Request timed out", "AI Assistant")
        return {"response": "⚠️ Request timed out. Please try again.", "quick_replies": []}
 
    except requests.exceptions.RequestException as e:
        frappe.log_error(f"SBS AI: API error — {str(e)}", "AI Assistant")
        return {"response": f"⚠️ Could not reach AI service: {str(e)}", "quick_replies": []}
 
    except Exception as e:
        frappe.log_error(f"SBS AI: Unexpected error — {str(e)}", "AI Assistant")
        return {"response": "⚠️ Something went wrong. Please try again.", "quick_replies": []}
 